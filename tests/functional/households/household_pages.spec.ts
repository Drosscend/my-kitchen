import { test } from '@japa/runner'
import { db } from '#shared/services/db'
import { householdPath, ownHousehold } from '#tests/helpers/households'
import { assertRedirectedTo } from '#tests/helpers/http'
import { addRecipe, BREAD } from '#tests/helpers/recipes'
import { resetState } from '#tests/helpers/state'
import { createUser } from '#tests/helpers/users'
import type { User } from '#identity/domain/user'

async function join(user: User, owner: User) {
  await db
    .insertInto('household_members')
    .values({ household_id: (await ownHousehold(owner)).toString(), user_id: user.id })
    .execute()
}

test.group('Household pages', (group) => {
  group.each.setup(() => resetState())

  test('opens a section from its short address in the own household', async ({ client }) => {
    const ada = await createUser('ada@example.com')

    const response = await client.get('/shopping').loginAs(ada).redirects(0)

    assertRedirectedTo(response, `${await householdPath(ada)}/shopping`)
  })

  test('remembers the household a device opened last', async ({ client }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    await join(bob, ada)
    const adaHousehold = (await ownHousehold(ada)).toString()

    const page = await client
      .get(`${await householdPath(ada)}/inventory`)
      .loginAs(bob)
      .withInertia()
    const remembered = await client
      .get('/recipes')
      .loginAs(bob)
      .withCookie('household', adaHousehold)
      .redirects(0)
    const forgotten = await client
      .get('/recipes')
      .loginAs(ada)
      .withCookie('household', (await ownHousehold(bob)).toString())
      .redirects(0)

    page.assertCookie('household', adaHousehold)
    assertRedirectedTo(remembered, `/households/${adaHousehold}/recipes`)
    assertRedirectedTo(forgotten, `/households/${adaHousehold}/recipes`)
  })

  test('shares the household on screen and those to switch to', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    await join(bob, ada)

    const page = await client
      .get(`${await householdPath(ada)}/recipes`)
      .loginAs(bob)
      .withInertia()

    const adaHousehold = (await ownHousehold(ada)).toString()
    const bobHousehold = (await ownHousehold(bob)).toString()
    assert.deepEqual(page.inertiaProps.household, {
      id: adaHousehold,
      name: 'Foyer de Ada Lovelace',
      isOwn: false,
    })
    assert.deepEqual(page.inertiaProps.households, [
      { id: bobHousehold, name: 'Foyer de Ada Lovelace', isOwn: true },
      { id: adaHousehold, name: 'Foyer de Ada Lovelace', isOwn: false },
    ])
  })

  test('lets every member use the kitchen of a household, and nobody else', async ({ client }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    const eve = await createUser('eve@example.com')
    await join(bob, ada)
    const recipe = await addRecipe(ada, BREAD)
    const recipePath = `${await householdPath(ada)}/recipes/${recipe.id}`

    const member = await client.get(recipePath).loginAs(bob).withInertia()
    const stranger = await client.get(recipePath).loginAs(eve).withInertia()
    const strangerWrite = await client
      .post(`${await householdPath(ada)}/inventory`)
      .loginAs(eve)
      .withCsrfToken()
      .form({ name: 'Lait', quantity: 1, unit: 'L', category: 'dairy', state: 'fresh' })
      .redirects(0)

    member.assertStatus(200)
    member.assertInertiaPropsContains({ recipe: { title: 'Pain maison' } })
    stranger.assertStatus(404)
    strangerWrite.assertStatus(404)
  })
})
