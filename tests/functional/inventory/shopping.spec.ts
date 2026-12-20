import app from '@adonisjs/core/services/app'
import { test } from '@japa/runner'
import { sql } from 'kysely'
import { AddIngredient } from '#inventory/actions/add_ingredient'
import { AddShoppingItems } from '#inventory/actions/add_shopping_items'
import { db } from '#shared/services/db'
import { householdPath, ownHousehold } from '#tests/helpers/households'
import { assertRedirectedTo } from '#tests/helpers/http'
import { addRecipe, BREAD } from '#tests/helpers/recipes'
import { resetState } from '#tests/helpers/state'
import { createUser } from '#tests/helpers/users'
import { today } from '#utils/dates'
import type { User } from '#identity/domain/user'
import type { NewShoppingItem } from '#inventory/domain/shopping_item'

async function addMilk(user: User, quantity = 2) {
  const addIngredient = await app.container.make(AddIngredient)
  const result = await addIngredient.execute({
    householdId: await ownHousehold(user),
    name: 'Lait',
    quantity,
    unit: 'L',
    category: 'dairy',
    state: 'fresh',
    lowStockThreshold: 1,
  })

  if (!result.ok) {
    throw new Error('Cannot add the test ingredient')
  }

  return result.value
}

async function listItems(user: User, items: NewShoppingItem[]) {
  const addShoppingItems = await app.container.make(AddShoppingItems)
  const result = await addShoppingItems.execute({ householdId: await ownHousehold(user), items })

  if (!result.ok) {
    throw new Error('Cannot list the test items')
  }

  return result.value.added
}

async function storedItems(user: User) {
  return db
    .selectFrom('shopping_items')
    .select(['id', 'ingredient_id', 'name', 'quantity', 'unit', 'category', 'state', 'in_basket'])
    .where('household_id', '=', (await ownHousehold(user)).toString())
    .orderBy('created_at')
    .execute()
}

async function storedStock(user: User) {
  return db
    .selectFrom('ingredients')
    .innerJoin('ingredient_batches', 'ingredient_batches.ingredient_id', 'ingredients.id')
    .select([
      'ingredients.name',
      'ingredients.unit',
      'ingredient_batches.quantity',
      sql<string | null>`expires_on::text`.as('expiresOn'),
    ])
    .where('ingredients.household_id', '=', (await ownHousehold(user)).toString())
    .orderBy('ingredients.name')
    .orderBy(sql`expires_on asc nulls last`)
    .execute()
}

test.group('Shopping list', (group) => {
  group.each.setup(() => resetState())

  test('recognizes a product of the pantry and keeps one line for it', async ({
    client,
    assert,
  }) => {
    const user = await createUser('ada@example.com')
    const milk = await addMilk(user)

    const added = await client
      .post(`${await householdPath(user)}/shopping`)
      .header('referer', `${await householdPath(user)}/shopping`)
      .loginAs(user)
      .withCsrfToken()
      .form({ name: 'laits' })
      .redirects(0)
    const again = await client
      .post(`${await householdPath(user)}/shopping`)
      .loginAs(user)
      .withCsrfToken()
      .form({ name: 'Lait' })
      .redirects(0)
    const items = await storedItems(user)
    const page = await client
      .get(`${await householdPath(user)}/shopping`)
      .loginAs(user)
      .withInertia()

    assertRedirectedTo(added, `${await householdPath(user)}/shopping`)
    added.assertFlashMessage('listed', { id: items[0].id, name: 'Lait', isAdded: true })
    again.assertFlashMessage('listed', { id: items[0].id, name: 'Lait', isAdded: false })
    assert.lengthOf(items, 1)
    assert.include(items[0], { ingredient_id: milk.id, quantity: 2, unit: 'L', category: 'dairy' })
    page.assertInertiaComponent('shopping/index')
    page.assertInertiaPropsContains({
      items: [{ name: 'Lait', aisle: 'chilled', aisleLabel: 'Frais', isInBasket: false }],
      pantry: [{ name: 'Lait', quantity: 2 }],
    })
  })

  test('fills in a common product and leaves an unknown one to the other aisle', async ({
    assert,
  }) => {
    const user = await createUser('ada@example.com')

    await listItems(user, [{ name: 'pommes de terre' }, { name: 'gomasio' }])

    const [potatoes, gomasio] = await storedItems(user)
    assert.include(potatoes, {
      name: 'Pommes de terre',
      quantity: 1,
      unit: 'kg',
      category: 'vegetables',
      ingredient_id: null,
    })
    assert.include(gomasio, { name: 'Gomasio', quantity: 1, unit: 'piece', category: 'other' })
  })

  test('lists a product when it runs out or falls under its threshold, once', async ({
    client,
    assert,
  }) => {
    const user = await createUser('ada@example.com')
    const milk = await addMilk(user, 3)

    async function adjust(delta: number) {
      return client
        .post(`${await householdPath(user)}/inventory/${milk.id}/adjust`)
        .loginAs(user)
        .withCsrfToken()
        .form({ delta })
        .redirects(0)
    }

    const stillEnough = await adjust(-2)
    const low = await adjust(-0.5)
    const items = await storedItems(user)
    const empty = await adjust(-0.5)

    stillEnough.assertFlashMissing('listed')
    low.assertFlashMessage('listed', { id: items[0].id, name: 'Lait', isAdded: true })
    empty.assertFlashMissing('listed')
    assert.lengthOf(await storedItems(user), 1)
    assert.equal(items[0].quantity, 3)

    await client
      .delete(`${await householdPath(user)}/shopping/${items[0].id}`)
      .loginAs(user)
      .withCsrfToken()
      .redirects(0)
    await adjust(0)
    assert.lengthOf(await storedItems(user), 0)
  })

  test('does not list a product that runs out twice when it was written by hand', async ({
    client,
    assert,
  }) => {
    const user = await createUser('ada@example.com')
    await client
      .post(`${await householdPath(user)}/shopping`)
      .loginAs(user)
      .withCsrfToken()
      .form({ name: 'lait' })
    const milk = await addMilk(user, 1)

    await client
      .post(`${await householdPath(user)}/inventory/${milk.id}/adjust`)
      .loginAs(user)
      .withCsrfToken()
      .form({ delta: -1 })
      .redirects(0)

    assert.lengthOf(await storedItems(user), 1)
  })

  test('keeps the item when its ingredient is deleted', async ({ client, assert }) => {
    const user = await createUser('ada@example.com')
    const milk = await addMilk(user)
    await listItems(user, [{ name: 'Lait' }])

    await client
      .delete(`${await householdPath(user)}/inventory/${milk.id}`)
      .loginAs(user)
      .withCsrfToken()
      .redirects(0)

    assert.containsSubset(await storedItems(user), [{ name: 'Lait', ingredient_id: null }])
  })

  test('puts a removed item back as it was, once', async ({ client, assert }) => {
    const user = await createUser('ada@example.com')
    const [leeks, rice] = await listItems(user, [{ name: 'Poireaux' }, { name: 'Riz' }])
    await client
      .patch(`${await householdPath(user)}/shopping/${leeks.id}`)
      .loginAs(user)
      .withCsrfToken()
      .form({ quantity: 6, unit: 'packet', isInBasket: true })
      .redirects(0)

    const removed = await client
      .delete(`${await householdPath(user)}/shopping/${leeks.id}`)
      .loginAs(user)
      .withCsrfToken()
      .redirects(0)
    const unlisted = removed.flashMessages().unlisted

    assert.deepEqual(
      (await storedItems(user)).map(({ name }) => name),
      ['Riz']
    )
    assert.containsSubset(unlisted, { name: 'Poireaux', quantity: 6, unit: 'packet' })

    const restored = await client
      .post(`${await householdPath(user)}/shopping/restore`)
      .loginAs(user)
      .withCsrfToken()
      .json(unlisted)
      .redirects(0)
    const restoredTwice = await client
      .post(`${await householdPath(user)}/shopping/restore`)
      .loginAs(user)
      .withCsrfToken()
      .json(unlisted)
      .redirects(0)

    const items = await storedItems(user)
    assert.lengthOf(items, 2)
    assert.include(items[0], {
      name: 'Poireaux',
      quantity: 6,
      unit: 'packet',
      category: 'vegetables',
      in_basket: true,
    })
    assert.equal(items[1].id, rice.id)
    assert.include(restored.flashMessages().listed, { id: items[0].id, isAdded: true })
    assert.include(restoredTwice.flashMessages().listed, { id: items[0].id, isAdded: false })
  })

  test('puts an item back linked to its ingredient while it exists', async ({ client, assert }) => {
    const user = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    const milk = await addMilk(user)
    const [item] = await listItems(user, [{ name: 'Lait' }])
    const removed = await client
      .delete(`${await householdPath(user)}/shopping/${item.id}`)
      .loginAs(user)
      .withCsrfToken()
      .redirects(0)
    const unlisted = removed.flashMessages().unlisted

    await client
      .post(`${await householdPath(bob)}/shopping/restore`)
      .loginAs(bob)
      .withCsrfToken()
      .json(unlisted)
      .redirects(0)
    await client
      .post(`${await householdPath(user)}/shopping/restore`)
      .loginAs(user)
      .withCsrfToken()
      .json(unlisted)
      .redirects(0)

    assert.containsSubset(await storedItems(user), [{ name: 'Lait', ingredient_id: milk.id }])
    assert.containsSubset(await storedItems(bob), [{ name: 'Lait', ingredient_id: null }])

    const [listed] = await storedItems(user)
    await client
      .delete(`${await householdPath(user)}/shopping/${listed.id}`)
      .loginAs(user)
      .withCsrfToken()
      .redirects(0)
    await client
      .delete(`${await householdPath(user)}/inventory/${milk.id}`)
      .loginAs(user)
      .withCsrfToken()
      .redirects(0)
    await client
      .post(`${await householdPath(user)}/shopping/restore`)
      .loginAs(user)
      .withCsrfToken()
      .json(unlisted)
      .redirects(0)

    assert.containsSubset(await storedItems(user), [{ name: 'Lait', ingredient_id: null }])
  })

  test('changes the quantity, and the unit only of an item the pantry does not know', async ({
    client,
    assert,
  }) => {
    const user = await createUser('ada@example.com')
    await addMilk(user)
    const [milk, leeks] = await listItems(user, [{ name: 'Lait' }, { name: 'Poireaux' }])

    for (const [item, quantity, unit] of [
      [milk, 500, 'mL'],
      [leeks, 6, 'packet'],
    ] as const) {
      await client
        .patch(`${await householdPath(user)}/shopping/${item.id}`)
        .loginAs(user)
        .withCsrfToken()
        .form({ quantity, unit, isInBasket: true })
        .redirects(0)
    }

    const items = await storedItems(user)
    assert.include(items[0], { name: 'Lait', quantity: 0.5, unit: 'L', in_basket: true })
    assert.include(items[1], { name: 'Poireaux', quantity: 6, unit: 'packet', in_basket: true })
  })

  test('puts the purchases on the shelves and empties the basket', async ({ client, assert }) => {
    const user = await createUser('ada@example.com')
    await addMilk(user)
    const [milk, rice, sponges] = await listItems(user, [
      { name: 'Lait' },
      { name: 'Riz' },
      { name: 'Éponges' },
    ])

    const stored = await client
      .post(`${await householdPath(user)}/shopping/purchases`)
      .loginAs(user)
      .withCsrfToken()
      .json({
        purchases: [
          { id: milk.id, quantity: 4, unit: 'L', category: 'dairy', expiresOn: today() },
          { id: rice.id, quantity: 1, unit: 'kg', category: 'starches' },
        ],
        discarded: [sponges.id],
      })
      .redirects(0)

    assertRedirectedTo(stored, `${await householdPath(user)}/shopping`)
    stored.assertFlashMessage('success', "2 produits rangés dans l'inventaire")
    stored.assertFlashMessage('event', { name: 'purchases-store', data: { count: 2 } })
    assert.lengthOf(await storedItems(user), 0)
    assert.deepEqual(await storedStock(user), [
      { name: 'Lait', unit: 'L', quantity: 4, expiresOn: today() },
      { name: 'Lait', unit: 'L', quantity: 2, expiresOn: null },
      { name: 'Riz', unit: 'kg', quantity: 1, expiresOn: null },
    ])

    const [again] = await listItems(user, [{ name: 'Lait' }])
    assert.equal(again.quantity, 4)
  })

  test('clears a basket with nothing to discard, or nothing to store', async ({
    client,
    assert,
  }) => {
    const user = await createUser('ada@example.com')
    const [rice, sponges] = await listItems(user, [{ name: 'Riz' }, { name: 'Éponges' }])

    for (const body of [
      {
        purchases: [{ id: rice.id, quantity: 1, unit: 'kg', category: 'starches' }],
        discarded: [],
      },
      { purchases: [], discarded: [sponges.id] },
    ]) {
      const response = await client
        .post(`${await householdPath(user)}/shopping/purchases`)
        .loginAs(user)
        .withCsrfToken()
        .json(body)
        .redirects(0)
      assertRedirectedTo(response, `${await householdPath(user)}/shopping`)
    }

    assert.lengthOf(await storedItems(user), 0)
    assert.lengthOf(await storedStock(user), 1)
  })

  test('stores nothing while a fresh product has no date', async ({ client, assert }) => {
    const user = await createUser('ada@example.com')
    const [rice, leeks] = await listItems(user, [{ name: 'Riz' }, { name: 'Poireaux' }])

    const stored = await client
      .post(`${await householdPath(user)}/shopping/purchases`)
      .loginAs(user)
      .withCsrfToken()
      .json({
        purchases: [
          { id: rice.id, quantity: 1, unit: 'kg', category: 'starches' },
          { id: leeks.id, quantity: 3, unit: 'piece', category: 'vegetables' },
        ],
        discarded: [],
      })
      .redirects(0)

    stored.assertFlashMessage(
      'error',
      'Un produit frais demande une date de péremption, ou « Sans date »'
    )
    assert.lengthOf(await storedItems(user), 2)
    assert.lengthOf(await storedStock(user), 0)
  })

  test('adds what a recipe misses', async ({ client, assert }) => {
    const user = await createUser('ada@example.com')
    const recipe = await addRecipe(user, BREAD)
    await listItems(user, [{ name: 'Eau' }])

    const page = await client
      .get(`${await householdPath(user)}/recipes/${recipe.id}`)
      .loginAs(user)
      .withInertia()
    const added = await client
      .post(`${await householdPath(user)}/recipes/${recipe.id}/shopping`)
      .loginAs(user)
      .withCsrfToken()
      .json({ refs: ['flour'] })
      .redirects(0)

    page.assertInertiaPropsContains({
      shopping: [
        { name: 'Farine', status: 'missing' },
        { name: 'Eau', status: 'listed' },
      ],
    })
    assertRedirectedTo(added, `${await householdPath(user)}/recipes/${recipe.id}`)
    added.assertFlashMessage('success', '1 article ajouté aux courses')
    assert.containsSubset(await storedItems(user), [{ name: 'Farine', quantity: 500, unit: 'g' }])
  })

  test('never touches another account', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    const [leeks] = await listItems(ada, [{ name: 'Poireaux' }])
    const recipe = await addRecipe(ada, BREAD)

    const updated = await client
      .patch(`${await householdPath(bob)}/shopping/${leeks.id}`)
      .loginAs(bob)
      .withCsrfToken()
      .form({ isInBasket: true })
      .redirects(0)
    await client
      .delete(`${await householdPath(bob)}/shopping/${leeks.id}`)
      .loginAs(bob)
      .withCsrfToken()
      .redirects(0)
    const stored = await client
      .post(`${await householdPath(bob)}/shopping/purchases`)
      .loginAs(bob)
      .withCsrfToken()
      .json({
        purchases: [
          { id: leeks.id, quantity: 1, unit: 'g', category: 'vegetables', expiresOn: null },
        ],
        discarded: [leeks.id],
      })
      .redirects(0)
    const copied = await client
      .post(`${await householdPath(bob)}/recipes/${recipe.id}/shopping`)
      .loginAs(bob)
      .withCsrfToken()
      .json({ refs: ['flour'] })
      .redirects(0)

    updated.assertFlashMessage('error', 'Article introuvable dans la liste de courses')
    stored.assertFlashMessage('error', 'Article introuvable dans la liste de courses')
    copied.assertFlashMessage('error', 'Recette introuvable')
    assert.containsSubset(await storedItems(ada), [{ name: 'Poireaux', in_basket: false }])
    assert.lengthOf(await storedItems(bob), 0)
  })
})
