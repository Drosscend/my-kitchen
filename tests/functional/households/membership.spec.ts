import { test } from '@japa/runner'
import { db } from '#shared/services/db'
import { householdPath, ownHousehold } from '#tests/helpers/households'
import { assertRedirectedTo } from '#tests/helpers/http'
import { resetState } from '#tests/helpers/state'
import { createUser } from '#tests/helpers/users'
import type { User } from '#identity/domain/user'

async function join(user: User, owner: User) {
  await db
    .insertInto('household_members')
    .values({ household_id: (await ownHousehold(owner)).toString(), user_id: user.id })
    .execute()
}

async function members(owner: User) {
  const rows = await db
    .selectFrom('household_members')
    .innerJoin('users', 'users.id', 'household_members.user_id')
    .select('users.email')
    .where('household_members.household_id', '=', (await ownHousehold(owner)).toString())
    .orderBy('users.email')
    .execute()

  return rows.map(({ email }) => email)
}

test.group('Household membership', (group) => {
  group.each.setup(() => resetState())

  test('lets a member leave, leaving behind what they added', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    await join(bob, ada)
    const path = await householdPath(ada)
    await client
      .post(`${path}/shopping`)
      .loginAs(bob)
      .withCsrfToken()
      .form({ name: 'Lait' })
      .redirects(0)

    const page = await client.get(path).loginAs(bob).withInertia()
    const left = await client.delete(`${path}/membership`).loginAs(bob).withCsrfToken().redirects(0)
    const after = await client.get(path).loginAs(bob)

    page.assertInertiaPropsContains({ canManage: false })
    assertRedirectedTo(left, '/account')
    left.assertFlashMessage('success', 'Tu as quitté le foyer')
    after.assertStatus(404)
    assert.deepEqual(await members(ada), ['ada@example.com'])
    assert.lengthOf(await db.selectFrom('shopping_items').selectAll().execute(), 1)
  })

  test('keeps the creator in their household', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    await join(bob, ada)
    const path = await householdPath(ada)

    const left = await client.delete(`${path}/membership`).loginAs(ada).withCsrfToken().redirects(0)
    const removed = await client
      .delete(`${path}/members/${ada.id}`)
      .loginAs(ada)
      .withCsrfToken()
      .redirects(0)

    for (const response of [left, removed]) {
      response.assertFlashMessage('error', 'Le créateur reste toujours dans son foyer')
    }
    assert.deepEqual(await members(ada), ['ada@example.com', 'bob@example.com'])
  })

  test('deletes a household its last member leaves', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    const household = (await ownHousehold(ada)).toString()
    await join(bob, ada)
    await db
      .updateTable('households')
      .set({ creator_id: null })
      .where('id', '=', household)
      .execute()
    await db
      .deleteFrom('household_members')
      .where('household_id', '=', household)
      .where('user_id', '=', ada.id)
      .execute()

    await client
      .delete(`/households/${household}/membership`)
      .loginAs(bob)
      .withCsrfToken()
      .redirects(0)

    const remaining = await db
      .selectFrom('households')
      .select('id')
      .where('id', '=', household)
      .execute()
    assert.lengthOf(remaining, 0)
  })

  test('lets only the creator remove a member', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    const eve = await createUser('eve@example.com')
    await join(bob, ada)
    await join(eve, ada)
    const path = await householdPath(ada)

    const byMember = await client
      .delete(`${path}/members/${eve.id}`)
      .loginAs(bob)
      .withCsrfToken()
      .redirects(0)
    const byCreator = await client
      .delete(`${path}/members/${eve.id}`)
      .loginAs(ada)
      .withCsrfToken()
      .redirects(0)
    const again = await client
      .delete(`${path}/members/${eve.id}`)
      .loginAs(ada)
      .withCsrfToken()
      .redirects(0)

    byMember.assertFlashMessage('error', 'Seul le créateur du foyer peut le gérer')
    assertRedirectedTo(byCreator, path)
    byCreator.assertFlashMessage('success', 'Membre retiré du foyer')
    again.assertFlashMessage('error', 'Ce membre ne fait pas partie du foyer')
    assert.deepEqual(await members(ada), ['ada@example.com', 'bob@example.com'])
    const removed = await client.get(`${path}/inventory`).loginAs(eve)
    removed.assertStatus(404)
  })
})
