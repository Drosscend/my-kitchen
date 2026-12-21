import { test } from '@japa/runner';
import { householdPath } from '#tests/helpers/households';
import { assertRedirectedTo } from '#tests/helpers/http';
import { resetState } from '#tests/helpers/state';
import { createUser, TEST_PASSWORD } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';
import type { ApiClient } from '@japa/api-client';

const THROTTLED = 'Trop de tentatives, réessaie plus tard';

function logIn(client: ApiClient, address: string, email: string, password = 'wrong-password') {
	return client
		.post('/login')
		.header('x-forwarded-for', address)
		.header('referer', '/login')
		.header('accept', 'text/html')
		.form({ email, password });
}

async function guessTenTimes(client: ApiClient, address: string, email: string) {
	for (let attempt = 0; attempt < 10; attempt++) {
		const response = await logIn(client, address, email);
		response.assertFlashMessage('inputErrorsBag', { password: ['Identifiants incorrects'] });
	}
}

test.group('Throttling', (group) => {
	group.each.setup(() => resetState());

	test('stops guessing the password of an account without stopping the rest of the home', async ({ client }) => {
		await createUser('ada@example.com');
		await createUser('bob@example.com');
		await guessTenTimes(client, '203.0.113.7', 'ada@example.com');

		const ada = await logIn(client, '203.0.113.7', ' ADA@example.com', TEST_PASSWORD);
		const bob = await logIn(client, '203.0.113.7', 'bob@example.com', TEST_PASSWORD);
		const adaElsewhere = await logIn(client, '198.51.100.4', 'ada@example.com', TEST_PASSWORD);

		assertRedirectedTo(ada, '/login');
		ada.assertFlashMessage('error', THROTTLED);
		assertRedirectedTo(bob, '/inventory');
		assertRedirectedTo(adaElsewhere, '/inventory');
	});

	test('counts the addresses of one IPv6 connection together', async ({ client }) => {
		await createUser('ada@example.com');
		await guessTenTimes(client, '2001:db8:1:2::1', 'ada@example.com');

		const sameHome = await logIn(client, '2001:db8:1:2:3:4:5:6', 'ada@example.com', TEST_PASSWORD);
		const otherHome = await logIn(client, '2001:db8:1:3::1', 'ada@example.com', TEST_PASSWORD);

		sameHome.assertFlashMessage('error', THROTTLED);
		assertRedirectedTo(otherHome, '/inventory');
	});

	test('stops an address trying reset links', async ({ client }) => {
		const tryLink = () =>
			client.post('/reset-password').header('referer', '/reset-password/guess').header('accept', 'text/html').form({
				token: 'guess',
				password: 'a-new-password',
				passwordConfirmation: 'a-new-password',
			});

		await Promise.all(Array.from({ length: 100 }, tryLink));

		const response = await tryLink();

		assertRedirectedTo(response, '/reset-password/guess');
		response.assertFlashMessage('error', THROTTLED);
	});

	test('stops guessing the password behind an open session', async ({ client }) => {
		const user = await createUser('ada@example.com');

		const change = (currentPassword: string) =>
			client.post('/account/password').loginAs(user).header('referer', '/account').header('accept', 'text/html').form({
				currentPassword,
				password: 'a-new-password',
				passwordConfirmation: 'a-new-password',
			});

		for (let attempt = 0; attempt < 10; attempt++) {
			await change('wrong-password');
		}

		const response = await change(TEST_PASSWORD);

		response.assertFlashMessage('error', THROTTLED);
	});

	test('stops what sends mails or opens accounts and sessions on demand', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const household = await householdPath(ada);

		const forms = [
			{ path: '/signup', allowed: 5 },
			{ path: '/forgot-password', allowed: 3 },
			{ path: '/cook/join', allowed: 20 },
			{ path: '/cook/demo', allowed: 10 },
			{ path: `${household}/invitations`, allowed: 10, user: ada },
		];

		for (const { path, allowed, user } of forms) {
			const submit = () => {
				const request = client.post(path).header('accept', 'text/html').form({});

				return user ? request.loginAs(user) : request;
			};

			const accepted = await Promise.all(Array.from({ length: allowed }, submit));
			const refused = await submit();

			assert.isTrue(accepted.every((response) => response.flashMessages().error !== THROTTLED, path));
			refused.assertFlashMessage('error', THROTTLED);
		}
	});

	test('stops an account sending tests to its devices, not the next one', async ({ client }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');

		const sendTest = (user: User) =>
			client.post('/account/push-devices/unknown/test').loginAs(user).header('accept', 'text/html');

		await Promise.all(Array.from({ length: 10 }, () => sendTest(ada)));

		const fromAda = await sendTest(ada);
		const fromBob = await sendTest(bob);

		fromAda.assertFlashMessage('error', THROTTLED);
		fromBob.assertFlashMessage('error', 'Appareil introuvable');
	});
});
