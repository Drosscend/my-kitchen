import { test } from '@japa/runner'
import { db } from '#shared/services/db'
import { inDays } from '#tests/helpers/dates'
import { householdPath, ownHousehold } from '#tests/helpers/households'
import { assertRedirectedTo } from '#tests/helpers/http'
import { resetState } from '#tests/helpers/state'
import { createUser } from '#tests/helpers/users'
import type { User } from '#identity/domain/user'

async function storedWarnings(user: User) {
  return db
    .selectFrom('expiry_warnings')
    .select(['category', 'perishable_days', 'shelf_stable_days'])
    .where('household_id', '=', (await ownHousehold(user)).toString())
    .execute()
}

test.group('Expiry warnings', (group) => {
  group.each.setup(() => resetState())

  test('grades the pantry against the warning days the user set', async ({ client, assert }) => {
    const user = await createUser('ada@example.com')
    await client
      .post(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withCsrfToken()
      .form({
        name: 'Yaourts',
        quantity: 4,
        unit: 'piece',
        category: 'dairy',
        state: 'fresh',
        lowStockThreshold: 0,
        expiresOn: inDays(5),
      })
      .redirects(0)

    const before = await client
      .get(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withInertia()
    before.assertInertiaPropsContains({ ingredients: [{ expiryStatus: 'ok' }] })

    const response = await client
      .put(`${await householdPath(user)}/expiry-warnings`)
      .loginAs(user)
      .withCsrfToken()
      .json({
        warnings: [
          { category: 'dairy', perishable: 7, shelfStable: null },
          { category: 'meat', perishable: null, shelfStable: null },
        ],
      })
      .redirects(0)

    assertRedirectedTo(response, await householdPath(user))
    assert.deepEqual(await storedWarnings(user), [
      { category: 'dairy', perishable_days: 7, shelf_stable_days: null },
    ])

    const after = await client
      .get(`${await householdPath(user)}/inventory`)
      .loginAs(user)
      .withInertia()
    after.assertInertiaPropsContains({ ingredients: [{ expiryStatus: 'soon' }] })

    const household = await client
      .get(await householdPath(user))
      .loginAs(user)
      .withInertia()
    household.assertInertiaPropsContains({
      expiryWarnings: [{ category: 'dairy', custom: { perishable: 7, shelfStable: null } }],
    })
  })

  test('puts every warning back to its default', async ({ client, assert }) => {
    const user = await createUser('ada@example.com')
    await client
      .put(`${await householdPath(user)}/expiry-warnings`)
      .loginAs(user)
      .withCsrfToken()
      .json({ warnings: [{ category: 'dairy', perishable: 7, shelfStable: 20 }] })
      .redirects(0)

    await client
      .put(`${await householdPath(user)}/expiry-warnings`)
      .loginAs(user)
      .withCsrfToken()
      .json({ warnings: [] })
      .redirects(0)

    assert.lengthOf(await storedWarnings(user), 0)
  })

  test('lets only the creator of a household change its warning days', async ({
    client,
    assert,
  }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    await db
      .insertInto('household_members')
      .values({ household_id: (await ownHousehold(ada)).toString(), user_id: bob.id })
      .execute()

    const response = await client
      .put(`${await householdPath(ada)}/expiry-warnings`)
      .loginAs(bob)
      .withCsrfToken()
      .json({ warnings: [{ category: 'dairy', perishable: 7, shelfStable: null }] })
      .redirects(0)

    response.assertFlashMessage('error', 'Seul le créateur du foyer peut le gérer')
    assert.lengthOf(await storedWarnings(ada), 0)
  })

  test('refuses a delay outside whole days between 0 and 365', async ({ client, assert }) => {
    const user = await createUser('ada@example.com')

    for (const perishable of [-1, 366, 2.5]) {
      await client
        .put(`${await householdPath(user)}/expiry-warnings`)
        .loginAs(user)
        .withCsrfToken()
        .json({ warnings: [{ category: 'dairy', perishable, shelfStable: null }] })
        .redirects(0)
    }

    assert.lengthOf(await storedWarnings(user), 0)
  })
})
