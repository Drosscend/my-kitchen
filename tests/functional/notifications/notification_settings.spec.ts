import { test } from '@japa/runner';
import { signUnsubscribeToken } from '#notifications/domain/unsubscribe_token';
import { db } from '#shared/services/db';
import { joinHousehold, ownHousehold } from '#tests/helpers/households';
import { assertRedirectedTo } from '#tests/helpers/http';
import { addPushDevice, fakePushSender, restorePushSender } from '#tests/helpers/push';
import { resetState } from '#tests/helpers/state';
import { createUser, TEST_PASSWORD } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';

const SUBSCRIPTION = {
	endpoint: 'https://1.1.1.1/one',
	keys: { p256dh: 'p256dh-key', auth: 'auth-secret' },
};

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

		const page = await client.get('/account/notifications').loginAs(user).withInertia();
		page.assertInertiaPropsContains({
			notifications: { expiryMail: true, householdCookingPush: false },
			isSharingKitchen: false,
		});

		const response = await client.put('/account/notifications').loginAs(user).json({ expiryMail: false });

		assertRedirectedTo(response, '/account/notifications');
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

	test('adds, tests and removes this device from the account page', async ({ client, assert }) => {
		const sender = fakePushSender();
		await createUser('ada@example.com');

		const login = await client
			.post('/login')
			.header(
				'user-agent',
				'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36',
			)
			.form({ email: 'ada@example.com', password: TEST_PASSWORD });

		const session = login.session();

		const added = await client
			.post('/account/push-devices')
			.withSession(session)
			.header('referer', '/account/notifications')
			.json(SUBSCRIPTION);

		assertRedirectedTo(added, '/account/notifications');
		added.assertFlashMessage('event', { name: 'push-enable' });
		const page = await client.get('/account/devices').withSession(session).withInertia();
		const settings = await client.get('/account/notifications').withSession(session).withInertia();
		page.assertInertiaPropsContains({
			devices: [{ browser: 'Chrome', system: 'Android', kind: 'phone', isCurrent: true, isNotified: true }],
		});
		settings.assertInertiaPropsContains({
			notifications: { expiryPush: true, securityPush: true },
			isThisDeviceNotified: true,
		});

		const tested = await client.post(`/account/push-devices/${session.auth_web}/test`).withSession(session);

		assertRedirectedTo(tested, '/account/devices');
		assert.lengthOf(sender.sent, 1);

		const removed = await client.delete(`/account/push-devices/${session.auth_web}`).withSession(session);

		assertRedirectedTo(removed, '/account/devices');
		const pushSubscriptions = await db.selectFrom('push_subscriptions').selectAll().execute();
		assert.lengthOf(pushSubscriptions, 0);
	});

	test('takes the subscription of a browser back once its user signs in', async ({ client, assert }) => {
		await createUser('ada@example.com');
		const login = await client.post('/login').form({ email: 'ada@example.com', password: TEST_PASSWORD });

		const resumed = await client.put('/account/push-devices').withSession(login.session()).json(SUBSCRIPTION);

		login.assertFlashMessage('hasSignedIn', true);
		resumed.assertStatus(204);
		const devices = await db.selectFrom('push_subscriptions').select(['session_id', 'endpoint']).execute();
		assert.deepEqual(devices, [{ session_id: login.session().auth_web, endpoint: SUBSCRIPTION.endpoint }]);
	});

	test('signs out a device, then all the others', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const login = await client.post('/login').form({ email: 'ada@example.com', password: TEST_PASSWORD });
		const phoneId = await addPushDevice(ada, 'https://push.example/phone');
		const tabletId = await addPushDevice(ada, 'https://push.example/tablet');
		const bobDeviceId = await addPushDevice(bob, 'https://push.example/bob');
		const signedIn = () => db.selectFrom('sessions').select('id').execute();

		const one = await client.delete(`/account/devices/${phoneId}`).withSession(login.session());
		const stranger = await client.delete(`/account/devices/${bobDeviceId}`).withSession(login.session());
		const afterOne = await signedIn();
		const others = await client.delete('/account/devices').withSession(login.session());
		const afterOthers = await signedIn();

		for (const response of [one, stranger, others]) {
			assertRedirectedTo(response, '/account/devices');
		}

		const currentId = login.session().auth_web;
		assert.sameDeepMembers(afterOne, [{ id: currentId }, { id: tabletId }, { id: bobDeviceId }]);
		assert.sameDeepMembers(afterOthers, [{ id: currentId }, { id: bobDeviceId }]);
	});

	test('mutes and follows a household again from its page', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await joinHousehold(ada, bob);
		const bobHouseholdId = await ownHousehold(bob);
		const bobHousehold = bobHouseholdId.toString();

		const muted = await client
			.put(`/account/notifications/households/${bobHousehold}`)
			.loginAs(ada)
			.json({ isFollowed: false });

		const page = await client.get('/account/notifications').loginAs(ada).withInertia();
		const household = await client.get(`/households/${bobHousehold}`).loginAs(ada).withInertia();

		assertRedirectedTo(muted, `/households/${bobHousehold}/notifications`);
		household.assertInertiaPropsContains({ overview: { isFollowed: false } });
		page.assertInertiaPropsContains({
			isSharingKitchen: true,
		});

		await client.put(`/account/notifications/households/${bobHousehold}`).loginAs(ada).json({ isFollowed: true });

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
