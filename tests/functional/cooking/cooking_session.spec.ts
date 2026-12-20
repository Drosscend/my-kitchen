import { test } from '@japa/runner'
import { db } from '#shared/services/db'
import { householdPath, joinHousehold, ownHousehold } from '#tests/helpers/households'
import { assertRedirectedTo } from '#tests/helpers/http'
import { fakePushSender, restorePushSender } from '#tests/helpers/push'
import { addRecipe, BREAD } from '#tests/helpers/recipes'
import { resetState } from '#tests/helpers/state'
import { createUser } from '#tests/helpers/users'
import type { User } from '#identity/domain/user'
import type { ApiClient } from '@japa/api-client'

/**
 * Starts a recipe of the household `owner` opened at sign-up, the user's
 * own one unless told otherwise.
 */
async function startSession(client: ApiClient, user: User, owner = user) {
  const recipe = await addRecipe(owner, BREAD)
  const response = await client
    .post(`${await householdPath(owner)}/recipes/${recipe.id}/cook`)
    .loginAs(user)
    .withCsrfToken()
    .redirects(0)
  const code = String(response.header('location')).replace('/cook/', '')

  return { recipe, response, code }
}

async function addDevice(user: User, endpoint: string) {
  await db
    .insertInto('push_subscriptions')
    .values({
      id: endpoint,
      user_id: user.id,
      endpoint,
      p256dh: 'p256dh-key',
      auth: 'auth-secret',
      label: 'Chrome sur Android',
    })
    .execute()
}

test.group('Cooking sessions', (group) => {
  group.each.setup(async () => {
    await resetState()
    return () => restorePushSender()
  })

  test('starts a session under a six digit code that anyone can open', async ({
    client,
    assert,
  }) => {
    const user = await createUser('ada@example.com')

    const { response, code } = await startSession(client, user)
    const page = await client.get(`/cook/${code}`).withInertia()
    const state = await client.get(`/cook/${code}/state`)

    assert.match(code, /^\d{6}$/)
    assertRedirectedTo(response, `/cook/${code}`)
    response.assertFlashMessage('event', { name: 'cooking-start' })
    page.assertInertiaComponent('cook/show')
    page.assertInertiaPropsContains({
      session: {
        code,
        recipe: { title: 'Pain maison' },
        state: { currentStepIndex: -1 },
      },
    })
    state.assertStatus(200)
    state.assertBodyContains({ code, state: { closed: false } })
    assert.deepEqual(
      await db
        .selectFrom('cooking_sessions')
        .select(['household_id', 'started_by_id'])
        .where('code', '=', code)
        .executeTakeFirstOrThrow(),
      { household_id: (await ownHousehold(user)).toString(), started_by_id: user.id }
    )
  })

  test('only starts sessions on recipes of the account', async ({ client }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    const recipe = await addRecipe(ada, BREAD)

    const foreign = await client
      .post(`${await householdPath(bob)}/recipes/${recipe.id}/cook`)
      .loginAs(bob)
      .withCsrfToken()
      .redirects(0)

    assertRedirectedTo(foreign, `${await householdPath(bob)}/recipes`)
    foreign.assertFlashMessage('error', 'Recette introuvable')
  })

  test('stamps updates on the server and merges timers as a whole', async ({ client, assert }) => {
    const user = await createUser('ada@example.com')
    const { code } = await startSession(client, user)
    const before = await client.get(`/cook/${code}/state`)

    const forward = await client
      .patch(`/cook/${code}/state`)
      .json({ currentStepIndex: 1, activeTimers: { rest: { total: 3600, startedAt: 1 } } })
    const timerKept = await client.patch(`/cook/${code}/state`).json({ currentStepIndex: 0 })
    const unknown = await client.patch('/cook/000000/state').json({ currentStepIndex: 0 })

    forward.assertStatus(200)
    forward.assertBodyContains({ state: { currentStepIndex: 1 } })
    assert.isAbove(forward.body().state.updatedAt, before.body().state.updatedAt)
    timerKept.assertBodyContains({
      state: { currentStepIndex: 0, activeTimers: { rest: { total: 3600 } } },
    })
    unknown.assertStatus(404)
    unknown.assertBodyContains({ error: 'Session introuvable ou expirée' })
  })

  test('joins by code and rejects unknown or expired ones', async ({ client }) => {
    const user = await createUser('ada@example.com')
    const { code } = await startSession(client, user)

    const joined = await client.post('/cook/join').withCsrfToken().form({ code }).redirects(0)
    const unknown = await client
      .post('/cook/join')
      .withCsrfToken()
      .form({ code: '000000' })
      .redirects(0)
    await db
      .updateTable('cooking_sessions')
      .set({ expires_at: new Date(Date.now() - 1000) })
      .where('code', '=', code)
      .execute()
    const expired = await client.get(`/cook/${code}`).withInertia()

    assertRedirectedTo(joined, `/cook/${code}`)
    joined.assertFlashMessage('event', { name: 'cooking-join' })
    assertRedirectedTo(unknown, '/cook/join')
    unknown.assertFlashMessage('error', 'Session introuvable ou expirée')
    expired.assertStatus(404)
    expired.assertInertiaComponent('errors/not_found')
  })

  test('stops an address guessing codes, never one polling its session', async ({ client }) => {
    const user = await createUser('ada@example.com')
    const { code } = await startSession(client, user)

    for (let poll = 0; poll < 25; poll++) {
      await client.get(`/cook/${code}/state`)
    }

    const polling = await client.get(`/cook/${code}/state`)

    for (let guess = 0; guess < 20; guess++) {
      await client.get('/cook/000000/state')
    }

    const blocked = await client.get(`/cook/${code}/state`).header('accept', 'application/json')

    polling.assertStatus(200)
    blocked.assertStatus(429)
  })

  test('lists the open sessions of the account on its recipe library', async ({
    client,
    assert,
  }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    const open = await startSession(client, ada)
    const closed = await startSession(client, ada)
    const expired = await startSession(client, ada)
    await startSession(client, bob)
    await client.patch(`/cook/${open.code}/state`).json({ currentStepIndex: 1 })
    await client.patch(`/cook/${closed.code}/state`).json({ closed: true })
    await db
      .updateTable('cooking_sessions')
      .set({ expires_at: new Date(Date.now() - 1000) })
      .where('code', '=', expired.code)
      .execute()

    const page = await client
      .get(`${await householdPath(ada)}/recipes`)
      .loginAs(ada)
      .withInertia()

    const { ongoingSessions } = page.inertiaProps

    page.assertInertiaComponent('recipes/index')
    assert.lengthOf(ongoingSessions, 1)
    assert.containsSubset(ongoingSessions[0], {
      code: open.code,
      recipeTitle: 'Pain maison',
      currentStepIndex: 1,
      stepCount: 2,
    })
  })

  test('pushes a started recipe to the other devices of the account', async ({
    client,
    assert,
  }) => {
    const sender = fakePushSender()
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    await addDevice(ada, 'https://push.example/laptop')
    await addDevice(ada, 'https://push.example/phone')
    await addDevice(bob, 'https://push.example/bob')
    const recipe = await addRecipe(ada, BREAD)

    const started = await client
      .post(`${await householdPath(ada)}/recipes/${recipe.id}/cook`)
      .loginAs(ada)
      .withCsrfToken()
      .form({ device: 'https://push.example/laptop' })
      .redirects(0)
    const code = String(started.header('location')).replace('/cook/', '')

    assert.deepEqual(sender.sent, [
      {
        endpoint: 'https://push.example/phone',
        message: {
          title: 'Pain maison',
          body: 'Recette lancée sur un autre appareil. Touche pour la suivre ici.',
          url: `/cook/${code}`,
        },
        ttlSeconds: 900,
      },
    ])
  })

  test('starts a recipe quietly once its push is turned off', async ({ client, assert }) => {
    const sender = fakePushSender()
    const ada = await createUser('ada@example.com')
    await addDevice(ada, 'https://push.example/phone')

    await client
      .put('/account/notifications')
      .loginAs(ada)
      .withCsrfToken()
      .json({ cookingPush: false })
      .redirects(0)
    await startSession(client, ada)

    assert.lengthOf(sender.sent, 0)
  })

  test('names the member who started a session for the others', async ({ client, assert }) => {
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    await db.updateTable('users').set({ name: 'Bob' }).where('id', '=', bob.id).execute()
    await joinHousehold(bob, ada)
    const own = await startSession(client, ada)
    const bobs = await startSession(client, bob, ada)

    const startedBy = async (viewer: User) => {
      const page = await client
        .get(`${await householdPath(ada)}/recipes`)
        .loginAs(viewer)
        .withInertia()
      const sessions: { code: string; startedBy: string | null }[] =
        page.inertiaProps.ongoingSessions
      return Object.fromEntries(sessions.map((session) => [session.code, session.startedBy]))
    }

    assert.deepEqual(await startedBy(ada), { [own.code]: null, [bobs.code]: 'Bob' })
    assert.deepEqual(await startedBy(bob), { [own.code]: 'Ada Lovelace', [bobs.code]: null })
  })

  test('pushes a started recipe to the members who asked for it', async ({ client, assert }) => {
    const sender = fakePushSender()
    const ada = await createUser('ada@example.com')
    const bob = await createUser('bob@example.com')
    const grace = await createUser('grace@example.com')
    const linus = await createUser('linus@example.com')
    await db.updateTable('users').set({ name: 'Bob' }).where('id', '=', bob.id).execute()
    for (const member of [bob, grace, linus]) {
      await joinHousehold(member, ada)
    }
    await addDevice(ada, 'https://push.example/ada')
    await addDevice(grace, 'https://push.example/grace')
    await addDevice(linus, 'https://push.example/linus')
    for (const member of [ada, linus]) {
      await client
        .put('/account/notifications')
        .loginAs(member)
        .withCsrfToken()
        .json({ householdCookingPush: true })
        .redirects(0)
    }
    await client
      .put(`/account/notifications/households/${(await ownHousehold(ada)).toString()}`)
      .loginAs(linus)
      .withCsrfToken()
      .json({ isFollowed: false })
      .redirects(0)

    const { code } = await startSession(client, bob, ada)

    assert.deepEqual(sender.sent, [
      {
        endpoint: 'https://push.example/ada',
        message: {
          title: 'Pain maison',
          body: 'Bob vient de lancer cette recette. Touche pour la suivre.',
          url: `/cook/${code}`,
        },
        ttlSeconds: 900,
      },
    ])
  })

  test('closes a session for every device and never reopens it', async ({ client }) => {
    const user = await createUser('ada@example.com')
    const { code } = await startSession(client, user)

    const closed = await client
      .patch(`/cook/${code}/state`)
      .header('accept', 'application/json')
      .json({ closed: true })
    const reopened = await client
      .patch(`/cook/${code}/state`)
      .header('accept', 'application/json')
      .json({ closed: false, currentStepIndex: 0 })
    const state = await client.get(`/cook/${code}/state`).header('accept', 'application/json')

    closed.assertStatus(200)
    reopened.assertStatus(200)
    state.assertBodyContains({ state: { closed: true } })
  })
})

test.group('Cooking demo sessions', (group) => {
  group.each.setup(() => resetState())

  test('opens a session without an account, where the demo stood', async ({ client, assert }) => {
    const timer = { total: 2700, startedAt: Date.now() }

    const response = await client
      .post('/cook/demo')
      .json({ currentStepIndex: 7, activeTimers: { cuisson: timer, unknown: timer } })
    const { code } = response.body()
    const state = await client.get(`/cook/${code}/state`)
    const stored = await db
      .selectFrom('cooking_sessions')
      .select(['household_id', 'started_by_id'])
      .where('code', '=', code)
      .executeTakeFirstOrThrow()

    response.assertStatus(201)
    assert.match(code, /^\d{6}$/)
    assert.deepEqual(stored, { household_id: null, started_by_id: null })
    assert.equal(state.body().recipe.title, 'Ratatouille au four')
    assert.deepEqual(state.body().state.currentStepIndex, 7)
    assert.deepEqual(state.body().state.activeTimers, { cuisson: timer })
  })

  test('refuses a state it cannot read', async ({ client }) => {
    const response = await client
      .post('/cook/demo')
      .accept('json')
      .json({ currentStepIndex: 'oven' })

    response.assertStatus(422)
  })
})
