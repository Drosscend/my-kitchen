import { test } from '@japa/runner';
import { signUnsubscribeToken } from '#notifications/domain/unsubscribe_token';
import { db } from '#shared/services/db';
import { joinHousehold, ownHousehold } from '#tests/helpers/households';
import { assertRedirectedTo } from '#tests/helpers/http';
import { addPushDevice, fakePushSender, restorePushSender } from '#tests/helpers/push';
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

		const response = await client.put('/account/notifications').loginAs(user).json({ expiryMail: false });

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

	test('unsubscribes a visitor from the page of the link, which changes nothing by itself', async ({
		client,
		assert,
	}) => {
		const user = await createUser('ada@example.com');
		const link = `/notifications/unsubscribe/${signUnsubscribeToken(user.getIdentifier())}`;

		const opened = await client.get(link).withInertia();

		opened.assertStatus(200);
		opened.assertInertiaPropsContains({ isSubscribed: true });
		const untouched = await storedExpiryMail(user);
		assert.isUndefined(untouched);

		const unsubscribed = await client.post(link).withInertia();

		assertRedirectedTo(unsubscribed, link);
		const confirmed = await client.get(link).withInertia();
		confirmed.assertInertiaPropsContains({ isSubscribed: false });
		const expiryMail = await storedExpiryMail(user);
		assert.isFalse(expiryMail);
	});

	test('takes a deleted account as unsubscribed', async ({ client }) => {
		const user = await createUser('ada@example.com');
		const link = `/notifications/unsubscribe/${signUnsubscribeToken(user.getIdentifier())}`;
		await db.deleteFrom('users').where('id', '=', user.id).execute();

		const opened = await client.get(link).withInertia();
		const posted = await client.post(link);

		opened.assertInertiaPropsContains({ isSubscribed: false });
		posted.assertStatus(204);
	});

	test('refuses a forged unsubscribe token', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');

		const opened = await client.get('/notifications/unsubscribe/forged').withInertia();
		const posted = await client.post('/notifications/unsubscribe/forged');

		opened.assertStatus(404);
		posted.assertStatus(404);
		const expiryMail = await storedExpiryMail(user);
		assert.isUndefined(expiryMail);
	});

	test('adds, tests and removes a device from the account page', async ({ client, assert }) => {
		const sender = fakePushSender();
		const user = await createUser('ada@example.com');

		const added = await client
			.post('/account/push-devices')
			.loginAs(user)
			.header(
				'user-agent',
				'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36',
			)
			.json({
				endpoint: 'https://1.1.1.1/one',
				keys: { p256dh: 'p256dh-key', auth: 'auth-secret' },
			});

		assertRedirectedTo(added, '/account');
		added.assertFlashMessage('event', { name: 'push-enable' });

		const page = await client.get('/account').loginAs(user).withInertia();
		page.assertInertiaPropsContains({
			pushDevices: [{ label: 'Chrome sur Android', endpoint: 'https://1.1.1.1/one' }],
			notifications: { expiryPush: true, securityPush: true },
		});
		const [device] = await db.selectFrom('push_subscriptions').select('id').execute();

		const tested = await client.post(`/account/push-devices/${device.id}/test`).loginAs(user);

		assertRedirectedTo(tested, '/account');
		assert.lengthOf(sender.sent, 1);

		const removed = await client.delete(`/account/push-devices/${device.id}`).loginAs(user);

		assertRedirectedTo(removed, '/account');
		const pushSubscriptions = await db.selectFrom('push_subscriptions').selectAll().execute();
		assert.lengthOf(pushSubscriptions, 0);
	});

	test('signs a device out with its user, leaving the others', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await addPushDevice(ada, 'https://push.example/phone');
		await addPushDevice(ada, 'https://push.example/laptop');
		await addPushDevice(bob, 'https://push.example/bob');

		const signedOut = await client.post('/logout').loginAs(ada).form({ device: 'https://push.example/phone' });
		await client.post('/logout').loginAs(ada).form({ device: 'https://push.example/bob' });
		await client.post('/logout').loginAs(ada);

		assertRedirectedTo(signedOut, '/login');
		const devices = await db.selectFrom('push_subscriptions').select('endpoint').orderBy('endpoint').execute();
		assert.deepEqual(devices, [{ endpoint: 'https://push.example/bob' }, { endpoint: 'https://push.example/laptop' }]);
	});

	test('never sends a test to the device of another account', async ({ client, assert }) => {
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await addPushDevice(ada, 'https://push.example/ada');
		const [device] = await db.selectFrom('push_subscriptions').select('id').execute();

		const tested = await client.post(`/account/push-devices/${device.id}/test`).loginAs(bob);

		tested.assertFlashMessage('error', 'Appareil introuvable');
		assert.lengthOf(sender.sent, 0);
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
			.json({ isFollowed: false });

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

		await client.put(`/account/notifications/households/${bobHousehold}`).loginAs(ada).json({ isFollowed: true });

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
			.header('referer', '/account')
			.json({ isFollowed: false });

		const mutedHouseholds = await db.selectFrom('muted_households').selectAll().execute();
		assert.lengthOf(mutedHouseholds, 0);
	});

	test('forgets a muted household once the member leaves it', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await joinHousehold(ada, bob);
		const bobHouseholdId = await ownHousehold(bob);
		const bobHousehold = bobHouseholdId.toString();
		await client.put(`/account/notifications/households/${bobHousehold}`).loginAs(ada).json({ isFollowed: false });

		await client.delete(`/households/${bobHousehold}/membership`).loginAs(ada);

		const mutedHouseholds = await db.selectFrom('muted_households').selectAll().execute();
		assert.lengthOf(mutedHouseholds, 0);
	});
});
