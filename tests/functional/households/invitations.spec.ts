import mail from '@adonisjs/mail/services/main'
import { test } from '@japa/runner'
import HouseholdInvitationMail from '#households/mails/household_invitation_mail'
import { db } from '#shared/services/db'
import { householdPath, joinHousehold, ownHousehold } from '#tests/helpers/households'
import { assertRedirectedTo } from '#tests/helpers/http'
import { queuedLink } from '#tests/helpers/mail'
import { resetState } from '#tests/helpers/state'
import { createUser, TEST_PASSWORD } from '#tests/helpers/users'
import type { User } from '#identity/domain/user'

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

test.group('Household invitations', (group) => {
  group.each.setup(async () => {
    await resetState()
    mail.fake()
    return () => mail.restore()
  })

  test('mails an invitation that waits on the account page of its address', async ({
    client,
    assert,
  }) => {
    const mailer = mail.fake()
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')

    const invited = await client
      .post(`${await householdPath(ada)}/invitations`)
      .loginAs(ada)
      .withCsrfToken()
      .form({ email: ' Bob@Example.com ' })
      .redirects(0)

    assertRedirectedTo(invited, await householdPath(ada))
    mailer.mails.assertQueued(HouseholdInvitationMail, (sent) =>
      sent.message.hasTo('bob@example.com')
    )
    assert.match(await queuedLink(mailer, /(\/invitations\/\S+)/), /^\/invitations\/[\w-]{43}$/)

    const household = await client
      .get(await householdPath(ada))
      .loginAs(ada)
      .withInertia()
    household.assertInertiaPropsContains({
      canManage: true,
      details: { invitations: [{ email: 'bob@example.com' }] },
    })

    const account = await client.get('/account').loginAs(bob).withInertia()
    account.assertInertiaPropsContains({
      invitations: [{ householdName: 'Foyer de Ada Lovelace', inviterName: 'Ada Lovelace' }],
    })
    const kitchen = await client.get('/inventory').loginAs(bob).withInertia().redirects(1)
    kitchen.assertInertiaPropsContains({
      invitations: [{ householdName: 'Foyer de Ada Lovelace' }],
    })
    const invitation = await db
      .selectFrom('household_invitations')
      .select('id')
      .executeTakeFirstOrThrow()

    const joined = await client
      .post(`/account/invitations/${invitation.id}`)
      .loginAs(bob)
      .withCsrfToken()
      .redirects(0)

    assertRedirectedTo(joined, `${await householdPath(ada)}/inventory`)
    assert.deepEqual(await members(ada), ['ada@example.com', 'bob@example.com'])
    const after = await client
      .get(await householdPath(ada))
      .loginAs(ada)
      .withInertia()
    after.assertInertiaPropsContains({ details: { invitations: [] } })
  })

  test('opens a link to whoever holds it until it expires', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    const eve = await createUser('eve@example.com')

    const created = await client
      .post(`${await householdPath(ada)}/invitation-links`)
      .loginAs(ada)
      .withCsrfToken()
      .redirects(0)
    const link = new URL(String(created.flashMessages().invitationLink)).pathname

    const page = await client.get(link).loginAs(bob).withInertia()
    page.assertInertiaPropsContains({
      status: 'invited',
      invitation: { householdName: 'Foyer de Ada Lovelace', inviterName: 'Ada Lovelace' },
    })

    for (const user of [bob, eve]) {
      await client.post(link).loginAs(user).withCsrfToken().redirects(0)
    }
    assert.deepEqual(await members(ada), ['ada@example.com', 'bob@example.com', 'eve@example.com'])

    const member = await client.get(link).loginAs(bob).withInertia()
    member.assertInertiaPropsContains({ status: 'member' })

    await db
      .updateTable('household_invitations')
      .set({ expires_at: new Date(0) })
      .execute()
    const expired = await client.get(link).loginAs(bob).withInertia()
    expired.assertStatus(404)
    expired.assertInertiaPropsContains({ status: 'expired', invitation: null })
  })

  test('brings a visitor back to the invitation after signing in', async ({ client }) => {
    const ada = await createUser('ada@example.com')
    await createUser('bob@example.com')
    const created = await client
      .post(`${await householdPath(ada)}/invitation-links`)
      .loginAs(ada)
      .withCsrfToken()
      .redirects(0)
    const link = new URL(String(created.flashMessages().invitationLink)).pathname

    const page = await client.get(link).withInertia()
    page.assertInertiaPropsContains({ status: 'guest' })
    page.assertSession('redirect.intendedUrl', link)

    const login = await client
      .post('/login')
      .withSession({ redirect: { intendedUrl: link } })
      .withCsrfToken()
      .form({ email: 'bob@example.com', password: TEST_PASSWORD })
      .redirects(0)
    assertRedirectedTo(login, link)
  })

  test('asks for a confirmed address before joining', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com', false)
    const created = await client
      .post(`${await householdPath(ada)}/invitation-links`)
      .loginAs(ada)
      .withCsrfToken()
      .redirects(0)
    const link = new URL(String(created.flashMessages().invitationLink)).pathname

    const page = await client.get(link).loginAs(bob).withInertia()
    const joined = await client.post(link).loginAs(bob).withCsrfToken().redirects(0)

    page.assertInertiaPropsContains({ status: 'unverified' })
    assertRedirectedTo(joined, '/verify-email')
    assert.deepEqual(await members(ada), ['ada@example.com'])
  })

  test('lets the address of an invitation decline it', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    const eve = await createUser('eve@example.com')
    await client
      .post(`${await householdPath(ada)}/invitations`)
      .loginAs(ada)
      .withCsrfToken()
      .form({ email: 'bob@example.com' })
      .redirects(0)
    const invitation = await db
      .selectFrom('household_invitations')
      .select('id')
      .executeTakeFirstOrThrow()

    const stranger = await client
      .delete(`/account/invitations/${invitation.id}`)
      .loginAs(eve)
      .withCsrfToken()
      .redirects(0)
    const declined = await client
      .delete(`/account/invitations/${invitation.id}`)
      .loginAs(bob)
      .withCsrfToken()
      .redirects(0)

    stranger.assertFlashMessage('error', "Cette invitation n'est plus valable")
    declined.assertFlashMessage('success', 'Invitation refusée')
    assert.lengthOf(await db.selectFrom('household_invitations').selectAll().execute(), 0)
    assert.deepEqual(await members(ada), ['ada@example.com'])
  })

  test('lets the creator cancel an invitation', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    const created = await client
      .post(`${await householdPath(ada)}/invitation-links`)
      .loginAs(ada)
      .withCsrfToken()
      .redirects(0)
    const link = new URL(String(created.flashMessages().invitationLink)).pathname
    const invitation = await db
      .selectFrom('household_invitations')
      .select('id')
      .executeTakeFirstOrThrow()

    await client
      .delete(`${await householdPath(ada)}/invitations/${invitation.id}`)
      .loginAs(ada)
      .withCsrfToken()
      .redirects(0)
    const joined = await client.post(link).loginAs(bob).withCsrfToken().redirects(0)

    joined.assertFlashMessage('error', "Cette invitation n'est plus valable")
    assert.deepEqual(await members(ada), ['ada@example.com'])
  })

  test('lets only the creator manage the household', async ({ client, assert }) => {
    const mailer = mail.fake()
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    await joinHousehold(bob, ada)
    const path = await householdPath(ada)

    const page = await client.get(path).loginAs(bob).withInertia()
    const invited = await client
      .post(`${path}/invitations`)
      .loginAs(bob)
      .withCsrfToken()
      .form({ email: 'eve@example.com' })
      .redirects(0)
    const linked = await client
      .post(`${path}/invitation-links`)
      .loginAs(bob)
      .withCsrfToken()
      .redirects(0)
    const renamed = await client
      .put(path)
      .loginAs(bob)
      .withCsrfToken()
      .form({ name: 'Chez Bob' })
      .redirects(0)

    page.assertInertiaPropsContains({
      canManage: false,
      details: {
        hasCreator: true,
        members: [
          { email: 'ada@example.com', isCreator: true },
          { email: 'bob@example.com', isCreator: false },
        ],
      },
    })
    for (const response of [invited, linked, renamed]) {
      response.assertFlashMessage('error', 'Seul le créateur du foyer peut le gérer')
    }
    mailer.mails.assertNoneQueued()
    assert.lengthOf(await db.selectFrom('household_invitations').selectAll().execute(), 0)

    await client.put(path).loginAs(ada).withCsrfToken().form({ name: '  Chez nous ' }).redirects(0)
    const household = await db
      .selectFrom('households')
      .select('name')
      .where('creator_id', '=', ada.id)
      .executeTakeFirstOrThrow()
    assert.equal(household.name, 'Chez nous')
  })

  test('keeps a stranger away from the page of a household', async ({ client }) => {
    const ada = await createUser('ada@example.com')
    const eve = await createUser('eve@example.com')

    const response = await client.get(await householdPath(ada)).loginAs(eve)

    response.assertStatus(404)
  })
})
