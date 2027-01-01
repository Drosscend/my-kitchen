import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { assertRedirectedTo } from '#tests/helpers/http';
import { openComputer, SAFARI_ON_IPHONE, showPhoneCode } from '#tests/helpers/phone_codes';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';

test.group('Phone sign-in', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => mail.restore();
	});

	test('shows a code to scan, then the phone that used it', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');

		const code = await client.post('/account/phone-code').loginAs(ada);
		const { pathname } = new URL(code.body().url);
		const waiting = await client.get('/account/phone-code').loginAs(ada);
		await client.post(pathname).header('user-agent', SAFARI_ON_IPHONE);
		const ready = await client.get('/account/phone-code').loginAs(ada);

		assert.equal(code.body().secondsLeft, 120);
		waiting.assertBody({ phone: null });
		ready.assertBody({ phone: { browser: 'Safari', system: 'iPhone' } });
	});

	test('signs nobody in before the confirmation, then opens the account', async ({ client }) => {
		const ada = await createUser('ada@example.com');
		const computer = await openComputer(ada);
		const token = await showPhoneCode(ada, computer);

		const page = await client.get(`/phone/${token}`).withInertia();
		const before = await client.get('/account').withSession(page.session());
		const signIn = await client.post(`/phone/${token}`);
		const after = await client.get('/account').withSession(signIn.session()).withInertia();

		page.assertStatus(200);
		page.assertInertiaPropsContains({ account: { name: 'Ada Lovelace', avatar: ada.avatar }, isSignedIn: false });
		assertRedirectedTo(before, '/login');
		assertRedirectedTo(signIn, '/install');
		signIn.assertFlashMessage('hasSignedIn', true);
		after.assertInertiaPropsContains({ user: { name: 'Ada Lovelace' } });
	});

	test('tells that a used code is no longer valid', async ({ client }) => {
		const ada = await createUser('ada@example.com');
		const computer = await openComputer(ada);
		const token = await showPhoneCode(ada, computer);
		await client.post(`/phone/${token}`);

		const replay = await client.post(`/phone/${token}`);
		const page = await client.get(`/phone/${token}`).withInertia();

		assertRedirectedTo(replay, `/phone/${token}`);
		page.assertStatus(404);
		page.assertInertiaPropsContains({ account: null });
	});

	test('shows no code for an address left unconfirmed', async ({ client }) => {
		const ada = await createUser('ada@example.com', false);

		const response = await client.post('/account/phone-code').loginAs(ada);

		assertRedirectedTo(response, '/verify-email');
	});
});
