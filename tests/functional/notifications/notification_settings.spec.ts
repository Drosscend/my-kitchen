import { test } from '@japa/runner';
import { signUnsubscribeToken } from '#notifications/domain/unsubscribe_token';
import { db } from '#shared/services/db';
import { joinHousehold, ownHousehold } from '#tests/helpers/households';
import { assertRedirectedTo } from '#tests/helpers/http';
import { fakePushSender, restorePushSender } from '#tests/helpers/push';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';

async function storedExpiryMail(user: User) {
	const row = await db
		.selectFrom('notification_settings')
		.select('expiry_mail')
		.where('user_id', '=', user.id)
		.executeTakeFirst();

	return row?.expiry_mail;
}

test.group('Notification settings', (group) => {
	group.each.setup(async () => {
		await resetState();

		return () => restorePushSender();
	});

	test('turns the expiry mail on by default and off from the account page', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');

		const page = await client.get('/account').loginAs(user).withInertia();
		page.assertInertiaPropsContains({
			notifications: { expiryMail: true, householdCookingPush: false },
			householdAlerts: [{ isShared: false }],
		});

		const response = await client
			.put('/account/notifications')
			.loginAs(user)
			.withCsrfToken()
			.json({ expiryMail: false })
			.redirects(0);

		assertRedirectedTo(response, '/account');
		const expiryMail = await storedExpiryMail(user);
		assert.isFalse(expiryMail);
	});

	test('lets the mailbox unsubscribe in one click with a signed token', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');

		const response = await client.post(`/notifications/unsubscribe/${signUnsubscribeToken(user.getIdentifier())}`);

		response.assertStatus(204);
		const expiryMail = await storedExpiryMail(user);
		assert.isFalse(expiryMail);
	});

	test('sends a mailbox that opens the unsubscribe link to the settings', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');

		const response = await client
			.get(`/notifications/unsubscribe/${signUnsubscribeToken(user.getIdentifier())}`)
			.redirects(0);

		assertRedirectedTo(response, '/account#notifications');
		const expiryMail = await storedExpiryMail(user);
		assert.isUndefined(expiryMail);
	});

	test('refuses a forged unsubscribe token', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');

		const response = await client.post('/notifications/unsubscribe/forged');

		response.assertStatus(404);
		const expiryMail = await storedExpiryMail(user);
		assert.isUndefined(expiryMail);
	});

	test('refuses a device endpoint the server should not call', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');

		for (const endpoint of ['http://push.example/one', 'https://127.0.0.1/push', 'https://postgres:5432/push']) {
			await client
				.post('/account/push-devices')
				.loginAs(user)
				.withCsrfToken()
				.json({ endpoint, keys: { p256dh: 'p256dh-key', auth: 'auth-secret' } })
				.redirects(0);
		}

		const pushSubscriptions = await db.selectFrom('push_subscriptions').selectAll().execute();
		assert.lengthOf(pushSubscriptions, 0);
	});

	test('adds, tests and removes a device from the account page', async ({ client, assert }) => {
		const sender = fakePushSender();
		const user = await createUser('ada@example.com');

		const added = await client
			.post('/account/push-devices')
			.loginAs(user)
			.withCsrfToken()
			.header(
				'user-agent',
				'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36',
			)
			.json({
				endpoint: 'https://push.example/one',
				keys: { p256dh: 'p256dh-key', auth: 'auth-secret' },
			})
			.redirects(0);

		assertRedirectedTo(added, '/account');
		added.assertFlashMessage('event', { name: 'push-enable' });

		const page = await client.get('/account').loginAs(user).withInertia();
		page.assertInertiaPropsContains({
			pushDevices: [{ label: 'Chrome sur Android', endpoint: 'https://push.example/one' }],
			notifications: { expiryPush: true, securityPush: true },
		});
		const [device] = await db.selectFrom('push_subscriptions').select('id').execute();

		const tested = await client
			.post(`/account/push-devices/${device.id}/test`)
			.loginAs(user)
			.withCsrfToken()
			.redirects(0);

		assertRedirectedTo(tested, '/account');
		assert.lengthOf(sender.sent, 1);

		const removed = await client
			.delete(`/account/push-devices/${device.id}`)
			.loginAs(user)
			.withCsrfToken()
			.redirects(0);

		assertRedirectedTo(removed, '/account');
		const pushSubscriptions = await db.selectFrom('push_subscriptions').selectAll().execute();
		assert.lengthOf(pushSubscriptions, 0);
	});

	test('follows or mutes each household of a member from the account page', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await joinHousehold(ada, bob);
		const bobHouseholdId = await ownHousehold(bob);
		const bobHousehold = bobHouseholdId.toString();

		const muted = await client
			.put(`/account/notifications/households/${bobHousehold}`)
			.loginAs(ada)
			.withCsrfToken()
			.json({ isFollowed: false })
			.redirects(0);

		const page = await client.get('/account').loginAs(ada).withInertia();
		const household = await client.get(`/households/${bobHousehold}`).loginAs(ada).withInertia();

		assertRedirectedTo(muted, `/households/${bobHousehold}`);
		household.assertInertiaPropsContains({ isFollowed: false });
		const adaHouseholdId = await ownHousehold(ada);
		page.assertInertiaPropsContains({
			householdAlerts: [
				{ id: adaHouseholdId.toString(), isFollowed: true, isShared: false },
				{ id: bobHousehold, isFollowed: false, isShared: true },
			],
		});

		await client
			.put(`/account/notifications/households/${bobHousehold}`)
			.loginAs(ada)
			.withCsrfToken()
			.json({ isFollowed: true })
			.redirects(0);

		const mutedHouseholds = await db.selectFrom('muted_households').selectAll().execute();
		assert.lengthOf(mutedHouseholds, 0);
	});

	test('refuses to mute a household the user does not belong to', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');

		const bobHouseholdId = await ownHousehold(bob);
		await client
			.put(`/account/notifications/households/${bobHouseholdId.toString()}`)
			.loginAs(ada)
			.withCsrfToken()
			.header('referer', '/account')
			.json({ isFollowed: false })
			.redirects(0);

		const mutedHouseholds = await db.selectFrom('muted_households').selectAll().execute();
		assert.lengthOf(mutedHouseholds, 0);
	});

	test('forgets a muted household once the member leaves it', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await joinHousehold(ada, bob);
		const bobHouseholdId = await ownHousehold(bob);
		const bobHousehold = bobHouseholdId.toString();
		await client
			.put(`/account/notifications/households/${bobHousehold}`)
			.loginAs(ada)
			.withCsrfToken()
			.json({ isFollowed: false })
			.redirects(0);

		await client.delete(`/households/${bobHousehold}/membership`).loginAs(ada).withCsrfToken().redirects(0);

		const mutedHouseholds = await db.selectFrom('muted_households').selectAll().execute();
		assert.lengthOf(mutedHouseholds, 0);
	});
});
