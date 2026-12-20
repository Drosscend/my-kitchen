import { test } from '@japa/runner'
import { sql } from 'kysely'
import { INGREDIENT_CATEGORY_VALUES } from '#inventory/domain/catalog'
import { db } from '#shared/services/db'
import { inDays } from '#tests/helpers/dates'
import { householdPath, ownHousehold } from '#tests/helpers/households'
import { assertRedirectedTo } from '#tests/helpers/http'
import { resetState } from '#tests/helpers/state'
import { createUser } from '#tests/helpers/users'
import type { User } from '#identity/domain/user'

const TOMATOES = {
  name: 'Tomates cerises',
  quantity: 250,
  unit: 'g',
  category: 'vegetables',
  state: 'fresh',
}

const YOGURTS = {
  name: 'Yaourts',
  quantity: 4,
  unit: 'piece',
  category: 'dairy',
  state: 'fresh',
}

async function storedIngredients(user: User) {
  return db
    .selectFrom('ingredients')
    .select([
      'id',
      'name',
      sql<number>`coalesce((select sum(quantity) from ingredient_batches where ingredient_id = ingredients.id), 0)`.as(
        'quantity'
      ),
      'unit',
      'category',
      'state',
    ])
    .where('household_id', '=', (await ownHousehold(user)).toString())
    .orderBy('name')
    .execute()
}

async function storedBatches(ingredientId: string) {
  return db
    .selectFrom('ingredient_batches')
    .select(['id', 'quantity', sql<string | null>`expires_on::text`.as('expiresOn'), 'expiry_kind'])
    .where('ingredient_id', '=', ingredientId)
    .orderBy(sql`expires_on asc nulls last`)
    .execute()
}

test.group('Inventory', (group) => {
  group.each.setup(() => resetState())

  test('adds, updates, adjusts and removes an ingredient of the account', async ({
    client,
    assert,
  }) => {
    const user = await createUser('ada@example.com')

    const added = await client
      .post(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withCsrfToken()
      .form(TOMATOES)
      .redirects(0)
    assertRedirectedTo(added, `${await householdPath(user)}/inventory`)
    added.assertFlashMessage('event', { name: 'ingredient-add' })
    const [ingredient] = await storedIngredients(user)
    assert.equal(ingredient.name, 'Tomates cerises')

    await client
      .patch(`${await householdPath(user)}/inventory/${ingredient.id}`)
      .loginAs(user)
      .withCsrfToken()
      .form({ name: 'Tomates', state: 'frozen' })
      .redirects(0)
    await client
      .post(`${await householdPath(user)}/inventory/${ingredient.id}/adjust`)
      .loginAs(user)
      .withCsrfToken()
      .form({ delta: -300 })
      .redirects(0)
    const [adjusted] = await storedIngredients(user)
    assert.include(adjusted, { name: 'Tomates', state: 'frozen', quantity: 0 })

    await client
      .delete(`${await householdPath(user)}/inventory/${ingredient.id}`)
      .loginAs(user)
      .withCsrfToken()
      .redirects(0)
    assert.lengthOf(await storedIngredients(user), 0)
  })

  test('restocks the product already there, in the same state', async ({ client, assert }) => {
    const user = await createUser('ada@example.com')
    const butter = {
      name: 'Beurre doux',
      quantity: 250,
      unit: 'g',
      category: 'dairy',
      state: 'fresh',
      expiresOn: inDays(7),
    }
    for (const product of [
      butter,
      { ...butter, name: 'beurre  Doux', quantity: 0.5, unit: 'kg', expiresOn: inDays(14) },
      { ...butter, state: 'frozen' },
      { ...butter, quantity: 2, unit: 'packet' },
    ]) {
      await client
        .post(`${await householdPath(user)}/inventory`)
        .loginAs(user)
        .withCsrfToken()
        .form(product)
        .redirects(0)
    }

    const page = await client
      .get(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withInertia()

    const stored = await storedIngredients(user)
    assert.sameDeepMembers(
      stored.map(({ name, quantity, unit, state }) => ({ name, quantity, unit, state })),
      [
        { name: 'Beurre doux', quantity: 750, unit: 'g', state: 'fresh' },
        { name: 'Beurre doux', quantity: 250, unit: 'g', state: 'frozen' },
        { name: 'Beurre doux', quantity: 2, unit: 'packet', state: 'fresh' },
      ]
    )
    const fresh = stored.find(({ quantity }) => quantity === 750)
    assert.deepEqual(
      (await storedBatches(fresh?.id ?? '')).map(({ quantity, expiresOn }) => [
        quantity,
        expiresOn,
      ]),
      [
        [250, inDays(7)],
        [500, inDays(14)],
      ]
    )
    page.assertInertiaPropsContains({ commonProducts: [{ name: 'Ail', category: 'vegetables' }] })
  })

  test('never touches another account', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    await client
      .post(`${await householdPath(ada)}/inventory`)
      .loginAs(ada)
      .withCsrfToken()
      .form(TOMATOES)
      .redirects(0)
    const [ingredient] = await storedIngredients(ada)

    const update = await client
      .patch(`${await householdPath(bob)}/inventory/${ingredient.id}`)
      .loginAs(bob)
      .withCsrfToken()
      .form({ name: 'Volées' })
      .redirects(0)
    const adjust = await client
      .post(`${await householdPath(bob)}/inventory/${ingredient.id}/adjust`)
      .loginAs(bob)
      .withCsrfToken()
      .form({ delta: -100 })
      .redirects(0)
    const remove = await client
      .delete(`${await householdPath(bob)}/inventory/${ingredient.id}`)
      .loginAs(bob)
      .withCsrfToken()
      .redirects(0)
    const page = await client
      .get(`${await householdPath(bob)}/inventory`)
      .loginAs(bob)
      .withInertia()

    update.assertFlashMessage('error', 'Ingrédient introuvable')
    adjust.assertFlashMessage('error', 'Ingrédient introuvable')
    remove.assertFlashMessage('error', 'Ingrédient introuvable')
    page.assertInertiaPropsContains({ ingredients: [] })
    assert.include((await storedIngredients(ada))[0], { name: 'Tomates cerises', quantity: 250 })
  })

  test('renders the pantry with the stock rules applied', async ({ client }) => {
    const user = await createUser('ada@example.com')
    await client
      .post(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withCsrfToken()
      .form(TOMATOES)
      .redirects(0)
    await client
      .post(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withCsrfToken()
      .form({
        name: 'Boulettes',
        quantity: 4,
        unit: 'piece',
        category: 'meat',
        state: 'frozen',
      })
      .redirects(0)

    const page = await client
      .get(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withInertia()

    page.assertInertiaComponent('inventory/index')
    page.assertInertiaPropsContains({
      ingredients: [
        { name: 'Boulettes', unitLabel: 'pièces', isLowStock: false, isPerishable: false },
        { name: 'Tomates cerises', unitLabel: 'g', isLowStock: false, isPerishable: true },
      ],
    })
  })

  test('welcomes an empty pantry until the browser closed the dialog', async ({ client }) => {
    const user = await createUser('ada@example.com')

    const first = await client
      .get(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withInertia()
    const closed = await client
      .get(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .plainCookie('pantry-welcome', 'seen')
      .withInertia()
    await client
      .post(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withCsrfToken()
      .form(TOMATOES)
      .redirects(0)
    const filled = await client
      .get(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withInertia()

    first.assertInertiaPropsContains({ showWelcome: true })
    closed.assertInertiaPropsContains({ showWelcome: false })
    filled.assertInertiaPropsContains({ showWelcome: false })
  })

  test('keeps a dry product out of the perishables with a best before date', async ({
    client,
    assert,
  }) => {
    const user = await createUser('ada@example.com')
    await client
      .post(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withCsrfToken()
      .form({
        name: 'Thon au naturel',
        quantity: 3,
        unit: 'box',
        category: 'fish',
        state: 'dry',
        expiresOn: inDays(400),
      })
      .redirects(0)
    const [ingredient] = await storedIngredients(user)

    const page = await client
      .get(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withInertia()

    page.assertInertiaPropsContains({
      ingredients: [
        {
          name: 'Thon au naturel',
          unitLabel: 'boîtes',
          stateLabel: 'Longue conservation',
          isPerishable: false,
          expiryStatus: 'ok',
        },
      ],
    })
    const [batch] = await storedBatches(ingredient.id)
    assert.deepEqual(await storedBatches(ingredient.id), [
      {
        id: batch.id,
        quantity: 3,
        expiresOn: inDays(400),
        expiry_kind: 'best_before',
      },
    ])
  })

  test('stores an ingredient in every category of the catalog', async ({ client, assert }) => {
    const user = await createUser('ada@example.com')

    for (const category of INGREDIENT_CATEGORY_VALUES) {
      await client
        .post(`${await householdPath(user)}/inventory`)
        .loginAs(user)
        .withCsrfToken()
        .form({ ...TOMATOES, name: category, category })
        .redirects(0)
    }

    const stored = await storedIngredients(user)
    assert.sameMembers(
      stored.map(({ category }) => category),
      INGREDIENT_CATEGORY_VALUES
    )
  })

  test('flags an ingredient under its own threshold, never without one', async ({ client }) => {
    const user = await createUser('ada@example.com')
    await client
      .post(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withCsrfToken()
      .form(TOMATOES)
      .redirects(0)
    const [ingredient] = await storedIngredients(user)
    const withoutThreshold = await client
      .get(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withInertia()

    await client
      .patch(`${await householdPath(user)}/inventory/${ingredient.id}`)
      .loginAs(user)
      .withCsrfToken()
      .json({ lowStockThreshold: 300 })
      .redirects(0)
    const under = await client
      .get(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withInertia()
    const negative = await client
      .patch(`${await householdPath(user)}/inventory/${ingredient.id}`)
      .loginAs(user)
      .header('referer', `${await householdPath(user)}/inventory`)
      .withCsrfToken()
      .json({ lowStockThreshold: -1 })
      .redirects(0)
    const unchanged = await client
      .get(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withInertia()

    withoutThreshold.assertInertiaPropsContains({
      ingredients: [{ lowStockThreshold: 0, isLowStock: false }],
    })
    under.assertInertiaPropsContains({
      ingredients: [{ lowStockThreshold: 300, isLowStock: true }],
    })
    negative.assertFlashMessage('inputErrorsBag', {
      lowStockThreshold: ['Ce champ doit valoir au moins 0'],
    })
    unchanged.assertInertiaPropsContains({ ingredients: [{ lowStockThreshold: 300 }] })
  })

  test('tracks batches with their own expiry date and consumes the earliest first', async ({
    client,
    assert,
  }) => {
    const user = await createUser('ada@example.com')
    await client
      .post(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withCsrfToken()
      .form({ ...YOGURTS, expiresOn: inDays(1) })
      .redirects(0)
    const [ingredient] = await storedIngredients(user)
    await client
      .post(`${await householdPath(user)}/inventory/${ingredient.id}/batches`)
      .loginAs(user)
      .withCsrfToken()
      .form({ quantity: 4, expiresOn: inDays(10) })
      .redirects(0)

    const page = await client
      .get(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withInertia()
    page.assertInertiaPropsContains({
      ingredients: [
        { name: 'Yaourts', quantity: 8, expiryStatus: 'soon', expiresOn: inDays(1), daysLeft: 1 },
      ],
    })

    await client
      .post(`${await householdPath(user)}/inventory/${ingredient.id}/adjust`)
      .loginAs(user)
      .withCsrfToken()
      .form({ delta: -5 })
      .redirects(0)
    const [batch] = await storedBatches(ingredient.id)
    assert.deepEqual(await storedBatches(ingredient.id), [
      { id: batch.id, quantity: 3, expiresOn: inDays(10), expiry_kind: 'use_by' },
    ])

    await client
      .patch(`${await householdPath(user)}/inventory/${ingredient.id}/batches/${batch.id}`)
      .loginAs(user)
      .withCsrfToken()
      .form({ expiresOn: '', quantity: 2 })
      .redirects(0)
    assert.deepEqual(await storedBatches(ingredient.id), [
      { id: batch.id, quantity: 2, expiresOn: null, expiry_kind: null },
    ])

    await client
      .delete(`${await householdPath(user)}/inventory/${ingredient.id}/batches/${batch.id}`)
      .loginAs(user)
      .withCsrfToken()
      .redirects(0)
    assert.include((await storedIngredients(user))[0], { name: 'Yaourts', quantity: 0 })
  })

  test('refuses invalid dates and batches of another account', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    await client
      .post(`${await householdPath(ada)}/inventory`)
      .loginAs(ada)
      .withCsrfToken()
      .form(YOGURTS)
      .redirects(0)
    const [ingredient] = await storedIngredients(ada)
    const [batch] = await storedBatches(ingredient.id)

    const invalid = await client
      .post(`${await householdPath(ada)}/inventory/${ingredient.id}/batches`)
      .loginAs(ada)
      .withCsrfToken()
      .form({ quantity: 1, expiresOn: '2026-02-30' })
      .redirects(0)
    const stolen = await client
      .patch(`${await householdPath(bob)}/inventory/${ingredient.id}/batches/${batch.id}`)
      .loginAs(bob)
      .withCsrfToken()
      .form({ quantity: 1 })
      .redirects(0)
    const missing = await client
      .delete(`${await householdPath(ada)}/inventory/${ingredient.id}/batches/nope`)
      .loginAs(ada)
      .withCsrfToken()
      .redirects(0)

    invalid.assertFlashMessage('error', "La date de péremption n'est pas valide")
    stolen.assertFlashMessage('error', 'Ingrédient introuvable')
    missing.assertFlashMessage('error', 'Lot introuvable')
    assert.deepEqual(await storedBatches(ingredient.id), [
      { id: batch.id, quantity: 4, expiresOn: null, expiry_kind: null },
    ])
  })

  test('renders the pantry as Markdown for an assistant', async ({ client, assert }) => {
    const user = await createUser('ada@example.com')
    await client
      .post(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withCsrfToken()
      .form(TOMATOES)
      .redirects(0)

    const markdown = await client
      .get(`${await householdPath(user)}/inventory/markdown`)
      .loginAs(user)

    markdown.assertStatus(200)
    assert.include(markdown.header('content-type'), 'text/markdown')
    markdown.assertTextIncludes('Tomates cerises')
  })
})
