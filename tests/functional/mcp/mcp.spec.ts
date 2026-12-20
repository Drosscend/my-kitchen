import mail from '@adonisjs/mail/services/main'
import { test } from '@japa/runner'
import { householdPath, joinHousehold, ownHousehold } from '#tests/helpers/households'
import { authorize } from '#tests/helpers/oauth'
import { addRecipe, BREAD, storedRecipes } from '#tests/helpers/recipes'
import { resetState } from '#tests/helpers/state'
import { createUser } from '#tests/helpers/users'
import { addDays, formatISO, parseISO, today } from '#utils/dates'
import type { User } from '#identity/domain/user'
import type { ApiClient, ApiResponse } from '@japa/api-client'

async function issueToken(client: ApiClient, user: User) {
  const { tokens } = await authorize(client, user)
  return tokens.access_token
}

interface ToolCall {
  name: string
  arguments: object
}

interface InitializeParams {
  protocolVersion: string
  capabilities: object
  clientInfo: { name: string; version: string }
}

type RpcParams = ToolCall | InitializeParams | Record<string, never>

interface RpcResult {
  serverInfo?: { title?: string; websiteUrl?: string; icons?: { src: string }[] }
  instructions?: string
  tools?: { name: string }[]
  isError?: boolean
  content?: { text: string }[]
  structuredContent?: object
}

/**
 * Speaks the 2025 flavor of the protocol, served statelessly: one
 * JSON-RPC request per POST, no session to open first.
 */
function rpc(client: ApiClient, token: string | null, method: string, params: RpcParams) {
  const request = client
    .post('/mcp')
    .header('accept', 'application/json, text/event-stream')
    .header('mcp-protocol-version', '2025-11-25')
    .json({ jsonrpc: '2.0', id: 1, method, params })

  return token ? request.bearerToken(token) : request
}

/**
 * The stateless legacy path answers over SSE: the result is the JSON of
 * the single data line.
 */
function rpcResult(response: ApiResponse): RpcResult {
  const data = response
    .text()
    .split('\n')
    .find((line) => line.startsWith('data: '))

  if (!data) {
    throw new Error(`No JSON-RPC result in ${response.text().slice(0, 200)}`)
  }

  const message: { result?: RpcResult; error?: { message: string } } = JSON.parse(data.slice(6))

  if (!message.result) {
    throw new Error(`JSON-RPC error: ${message.error?.message}`)
  }

  return message.result
}

function structured<TOutput extends object>(response: ApiResponse) {
  // SAFETY: Each test reads the output its tool declares through outputSchema.
  return rpcResult(response).structuredContent as TOutput
}

function errorText(response: ApiResponse) {
  const result = rpcResult(response)

  if (!result.isError) {
    throw new Error('The tool call did not fail')
  }

  return result.content?.[0]?.text ?? ''
}

const FLOUR = { name: 'Farine', quantity: 500, unit: 'g', category: 'starches' }

test.group('MCP', (group) => {
  group.each.setup(async () => {
    await resetState()
    mail.fake()
    return () => mail.restore()
  })

  test('refuses requests without a valid access token', async ({ client, assert }) => {
    const missing = await rpc(client, null, 'tools/list', {})
    const wrong = await rpc(client, 'not-a-real-token-value', 'tools/list', {})

    missing.assertStatus(401)
    assert.include(
      missing.header('www-authenticate'),
      'resource_metadata="http://localhost:3333/.well-known/oauth-protected-resource/mcp"'
    )
    wrong.assertStatus(401)
    assert.include(wrong.header('www-authenticate'), 'error="invalid_token"')
  })

  test('introduces itself with the site name and icon', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const token = await issueToken(client, ada)

    const response = await rpc(client, token, 'initialize', {
      protocolVersion: '2025-11-25',
      capabilities: {},
      clientInfo: { name: 'tests', version: '0' },
    })

    response.assertStatus(200)
    const serverInfo = rpcResult(response).serverInfo
    assert.equal(serverInfo?.title, 'Mon Garde-Manger')
    assert.equal(serverInfo?.websiteUrl, 'http://localhost:3333')
    assert.equal(serverInfo?.icons?.[0]?.src, 'http://localhost:3333/favicon-192.png')
    assert.include(rpcResult(response).instructions, 'list_households')
  })

  test('lists the tools and reads the pantry of the token owner only', async ({
    client,
    assert,
  }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    const token = await issueToken(client, ada)
    await client
      .post(`${await householdPath(bob)}/inventory`)
      .loginAs(bob)
      .withCsrfToken()
      .form({
        name: 'Secret de Bob',
        quantity: 1,
        unit: 'piece',
        category: 'other',
        state: 'fresh',
        lowStockThreshold: 0,
      })
      .redirects(0)

    const tools = await rpc(client, token, 'tools/list', {})
    const added = await rpc(client, token, 'tools/call', {
      name: 'add_ingredient',
      arguments: FLOUR,
    })
    const listed = await rpc(client, token, 'tools/call', {
      name: 'list_ingredients',
      arguments: {},
    })

    tools.assertStatus(200)
    assert.sameMembers(rpcResult(tools).tools?.map((tool) => tool.name) ?? [], [
      'list_households',
      'list_ingredients',
      'add_ingredient',
      'update_ingredient',
      'add_ingredient_batch',
      'update_ingredient_batch',
      'consume_ingredients',
      'remove_ingredient',
      'list_shopping_items',
      'add_shopping_items',
      'update_shopping_item',
      'remove_shopping_items',
      'store_purchases',
      'list_recipes',
      'get_recipe',
      'add_recipe',
      'update_recipe',
      'delete_recipe',
    ])
    assert.containsSubset(structured(added), { ingredient: { name: 'Farine', state: 'dry' } })
    assert.deepEqual(
      structured<{ ingredients: { name: string }[] }>(listed).ingredients.map((item) => item.name),
      ['Farine']
    )
  })

  test('finds an ingredient whatever its accents and ligatures', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const token = await issueToken(client, ada)
    await rpc(client, token, 'tools/call', {
      name: 'add_ingredient',
      arguments: { ...FLOUR, name: 'Œufs' },
    })
    await rpc(client, token, 'tools/call', { name: 'add_ingredient', arguments: FLOUR })

    const listed = await rpc(client, token, 'tools/call', {
      name: 'list_ingredients',
      arguments: { search: 'oeuf' },
    })

    assert.deepEqual(
      structured<{ ingredients: { name: string }[] }>(listed).ingredients.map((item) => item.name),
      ['Œufs']
    )
  })

  test('consumes ingredients and reports business errors as tool errors', async ({
    client,
    assert,
  }) => {
    const ada = await createUser('ada@example.com')
    const token = await issueToken(client, ada)
    const added = await rpc(client, token, 'tools/call', {
      name: 'add_ingredient',
      arguments: FLOUR,
    })
    const id = structured<{ ingredient: { id: string } }>(added).ingredient.id

    const consumed = await rpc(client, token, 'tools/call', {
      name: 'consume_ingredients',
      arguments: { items: [{ id, quantity: 800 }] },
    })
    const unknown = await rpc(client, token, 'tools/call', {
      name: 'remove_ingredient',
      arguments: { id: 'nope' },
    })

    assert.containsSubset(structured(consumed), {
      ingredients: [{ id, quantity: 0 }],
      addedToShoppingList: ['Farine'],
    })
    assert.include(errorText(unknown), 'Ingrédient introuvable')
  })

  test('consumes nothing when one of the ingredients is unknown', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const token = await issueToken(client, ada)
    const added = await rpc(client, token, 'tools/call', {
      name: 'add_ingredient',
      arguments: FLOUR,
    })
    const id = structured<{ ingredient: { id: string } }>(added).ingredient.id

    const consumed = await rpc(client, token, 'tools/call', {
      name: 'consume_ingredients',
      arguments: {
        items: [
          { id, quantity: 100 },
          { id: 'nope', quantity: 1 },
        ],
      },
    })
    const listed = await rpc(client, token, 'tools/call', {
      name: 'list_ingredients',
      arguments: {},
    })

    assert.equal(errorText(consumed), 'Ingrédient introuvable : nope')
    assert.containsSubset(structured(listed), { ingredients: [{ id, quantity: 500 }] })
  })

  test('adds up the consumptions of an ingredient listed twice', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const token = await issueToken(client, ada)
    const added = await rpc(client, token, 'tools/call', {
      name: 'add_ingredient',
      arguments: FLOUR,
    })
    const id = structured<{ ingredient: { id: string } }>(added).ingredient.id

    const consumed = await rpc(client, token, 'tools/call', {
      name: 'consume_ingredients',
      arguments: {
        items: [
          { id, quantity: 100 },
          { id, quantity: 150 },
        ],
      },
    })

    assert.deepEqual(
      structured<{ ingredients: { quantity: number }[] }>(consumed).ingredients.map(
        (item) => item.quantity
      ),
      [250]
    )
  })

  test('restocks with dated batches and lists what expires soon', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const token = await issueToken(client, ada)
    const tomorrow = formatISO(addDays(parseISO(today()), 1), { representation: 'date' })
    const milk = await rpc(client, token, 'tools/call', {
      name: 'add_ingredient',
      arguments: { name: 'Lait', quantity: 1, unit: 'L', category: 'dairy' },
    })
    await rpc(client, token, 'tools/call', { name: 'add_ingredient', arguments: FLOUR })
    const id = structured<{ ingredient: { id: string } }>(milk).ingredient.id

    const restocked = await rpc(client, token, 'tools/call', {
      name: 'add_ingredient_batch',
      arguments: { id, quantity: 2, expiresOn: tomorrow },
    })
    const expiring = await rpc(client, token, 'tools/call', {
      name: 'list_ingredients',
      arguments: { expiringWithinDays: 3 },
    })

    assert.containsSubset(structured(restocked), {
      ingredient: {
        quantity: 3,
        batches: [{ quantity: 2, expiresOn: tomorrow, expiryKind: 'use_by' }],
      },
    })
    assert.containsSubset(structured(expiring), {
      ingredients: [{ id, expiryStatus: 'soon', expiresOn: tomorrow, daysLeft: 1 }],
    })
    assert.lengthOf(structured<{ ingredients: object[] }>(expiring).ingredients, 1)
  })

  test('updates an ingredient and one of its batches', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const token = await issueToken(client, ada)
    const tomorrow = formatISO(addDays(parseISO(today()), 1), { representation: 'date' })
    const added = await rpc(client, token, 'tools/call', {
      name: 'add_ingredient',
      arguments: FLOUR,
    })
    const { id, batches } = structured<{
      ingredient: { id: string; batches: { id: string }[] }
    }>(added).ingredient

    const updated = await rpc(client, token, 'tools/call', {
      name: 'update_ingredient',
      arguments: { id, name: 'Farine T65', lowStockThreshold: 800 },
    })
    const batch = await rpc(client, token, 'tools/call', {
      name: 'update_ingredient_batch',
      arguments: { id, batchId: batches[0].id, quantity: 300, expiresOn: tomorrow },
    })
    const low = await rpc(client, token, 'tools/call', {
      name: 'list_ingredients',
      arguments: { lowStockOnly: true },
    })

    assert.containsSubset(structured(updated), {
      ingredient: { name: 'Farine T65', lowStockThreshold: 800 },
    })
    assert.containsSubset(structured(batch), {
      ingredient: { quantity: 300, batches: [{ quantity: 300, expiresOn: tomorrow }] },
    })
    assert.containsSubset(structured(low), { ingredients: [{ id, isLowStock: true }] })
  })

  test('fills the shopping list and stores what was bought', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const token = await issueToken(client, ada)
    await rpc(client, token, 'tools/call', { name: 'add_ingredient', arguments: FLOUR })

    const added = await rpc(client, token, 'tools/call', {
      name: 'add_shopping_items',
      arguments: {
        items: [
          { name: 'farine', amount: { quantity: 1, unit: 'kg' } },
          { name: 'Poireaux' },
          { name: 'Éponges' },
        ],
      },
    })
    const [flour, leeks, sponges] = structured<{ added: { id: string }[] }>(added).added
    await rpc(client, token, 'tools/call', {
      name: 'update_shopping_item',
      arguments: { id: leeks.id, quantity: 4, isInBasket: true },
    })
    const listed = await rpc(client, token, 'tools/call', {
      name: 'list_shopping_items',
      arguments: {},
    })
    const undated = await rpc(client, token, 'tools/call', {
      name: 'store_purchases',
      arguments: { purchases: [{ id: leeks.id }] },
    })
    const stored = await rpc(client, token, 'tools/call', {
      name: 'store_purchases',
      arguments: { purchases: [{ id: flour.id }, { id: leeks.id, expiresOn: today() }] },
    })
    await rpc(client, token, 'tools/call', {
      name: 'remove_shopping_items',
      arguments: { ids: [sponges.id] },
    })
    const emptied = await rpc(client, token, 'tools/call', {
      name: 'list_shopping_items',
      arguments: {},
    })

    assert.containsSubset(structured(added), {
      added: [{ name: 'Farine', quantity: 1000, unit: 'g' }, { name: 'Poireaux' }],
      alreadyListed: [],
    })
    assert.containsSubset(structured(listed), {
      items: [{ name: 'Poireaux', quantity: 4, aisle: 'Fruits et légumes', isInBasket: true }],
    })
    assert.equal(
      errorText(undated),
      'Un produit frais demande une date de péremption, ou « Sans date » : Poireaux'
    )
    assert.containsSubset(structured(stored), {
      ingredients: [
        { name: 'Farine', quantity: 1500 },
        { name: 'Poireaux', quantity: 4, batches: [{ expiresOn: today() }] },
      ],
    })
    assert.deepEqual(structured(emptied), { items: [] })
  })

  test('adds, reads, replaces and deletes recipes as documents', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const token = await issueToken(client, ada)

    const added = await rpc(client, token, 'tools/call', {
      name: 'add_recipe',
      arguments: { recipe: BREAD },
    })
    const id = structured<{ recipe: { id: string } }>(added).recipe.id
    const replaced = await rpc(client, token, 'tools/call', {
      name: 'update_recipe',
      arguments: { id, recipe: { ...BREAD, title: 'Pain complet' } },
    })
    const read = await rpc(client, token, 'tools/call', { name: 'get_recipe', arguments: { id } })
    const deleted = await rpc(client, token, 'tools/call', {
      name: 'delete_recipe',
      arguments: { id },
    })

    assert.containsSubset(structured(added), {
      recipe: { title: 'Pain maison', baseServings: 2, ingredients: [{ id: 'flour' }] },
    })
    assert.containsSubset(structured(replaced), { recipe: { id, title: 'Pain complet' } })
    assert.containsSubset(structured(read), {
      recipe: {
        title: 'Pain complet',
        steps: [{ id: 'mix' }, { id: 'rest', timerSeconds: 3600 }],
      },
    })
    assert.deepEqual(structured(deleted), { deleted: true })
    assert.lengthOf(await storedRecipes(ada), 0)
  })

  test('reports invalid documents and unknown recipes as tool errors', async ({
    client,
    assert,
  }) => {
    const ada = await createUser('ada@example.com')
    const token = await issueToken(client, ada)

    const duplicate = await rpc(client, token, 'tools/call', {
      name: 'add_recipe',
      arguments: {
        recipe: { ...BREAD, ingredients: [BREAD.ingredients[0], BREAD.ingredients[0]] },
      },
    })
    const unknown = await rpc(client, token, 'tools/call', {
      name: 'update_recipe',
      arguments: { id: 'nope', recipe: BREAD },
    })

    assert.equal(
      errorText(duplicate),
      'Recette invalide : deux ingrédients ou deux étapes portent le même id'
    )
    assert.equal(errorText(unknown), 'Recette introuvable')
    assert.lengthOf(await storedRecipes(ada), 0)
  })

  test('only sees recipes of the token owner', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    await addRecipe(bob, BREAD)
    const token = await issueToken(client, ada)

    const listed = await rpc(client, token, 'tools/call', { name: 'list_recipes', arguments: {} })

    assert.deepEqual(structured(listed), { recipes: [] })
  })

  test('asks which household to work on when the user has several', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    await joinHousehold(ada, bob)
    const token = await issueToken(client, ada)
    const adaHousehold = (await ownHousehold(ada)).toString()
    const bobHousehold = (await ownHousehold(bob)).toString()

    const households = await rpc(client, token, 'tools/call', {
      name: 'list_households',
      arguments: {},
    })
    const ambiguous = await rpc(client, token, 'tools/call', {
      name: 'list_ingredients',
      arguments: {},
    })
    await rpc(client, token, 'tools/call', {
      name: 'add_ingredient',
      arguments: { ...FLOUR, household: bobHousehold },
    })
    const bobPantry = await rpc(client, token, 'tools/call', {
      name: 'list_ingredients',
      arguments: { household: bobHousehold },
    })
    const adaPantry = await rpc(client, token, 'tools/call', {
      name: 'list_ingredients',
      arguments: { household: adaHousehold },
    })

    assert.deepEqual(
      structured<{ households: { id: string; isOwn: boolean }[] }>(households).households.map(
        ({ id, isOwn }) => ({ id, isOwn })
      ),
      [
        { id: adaHousehold, isOwn: true },
        { id: bobHousehold, isOwn: false },
      ]
    )
    assert.include(errorText(ambiguous), 'demande-lui dans lequel agir')
    assert.include(errorText(ambiguous), bobHousehold)
    assert.deepEqual(
      structured<{ ingredients: { name: string }[] }>(bobPantry).ingredients.map(
        (item) => item.name
      ),
      ['Farine']
    )
    assert.isEmpty(structured<{ ingredients: object[] }>(adaPantry).ingredients)
  })

  test('refuses a household the user does not belong to', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    const token = await issueToken(client, ada)

    const response = await rpc(client, token, 'tools/call', {
      name: 'list_shopping_items',
      arguments: { household: (await ownHousehold(bob)).toString() },
    })

    assert.include(errorText(response), 'Foyer inconnu')
  })
})
