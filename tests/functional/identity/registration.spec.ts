import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { RequestEmailChange } from '#identity/actions/request_email_change';
import EmailCodeMail from '#identity/mails/email_code_mail';
import { assertRedirectedTo } from '#tests/helpers/http';
import { emailCode, queuedLink } from '#tests/helpers/mail';
import { resetState } from '#tests/helpers/state';
import { createUser, storedUser, TEST_PASSWORD } from '#tests/helpers/users';

const SIGNUP_FORM = {
	name: 'Ada',
	email: 'ada@example.com',
	password: 'a-secure-password',
	passwordConfirmation: 'a-secure-password',
};

test.group('Registration', (group) => {
	group.each.setup(async () => {
		await resetState();

		return () => mail.restore();
	});

	test('creates an unverified account and mails its code', async ({ client, assert }) => {
		const mailer = mail.fake();

		const response = await client.post('/signup').form(SIGNUP_FORM);

		assertRedirectedTo(response, '/verify-email');
		response.assertFlashMessage('event', { name: 'signup-complete', data: { method: 'email' } });
		const adaAccount = await storedUser('ada@example.com');
		assert.isNull(adaAccount?.email_verified_at);
		mailer.mails.assertQueued(EmailCodeMail);
	});

	test('refuses a signup without a first name', async ({ client, assert }) => {
		const response = await client
			.post('/signup')
			.header('referer', '/signup')
			.form({ ...SIGNUP_FORM, name: '  ' });

		assertRedirectedTo(response, '/signup');
		const adaAccount = await storedUser('ada@example.com');
		assert.isUndefined(adaAccount);
	});

	test('refuses an address already taken', async ({ client }) => {
		await createUser('ada@example.com');

		const response = await client.post('/signup').header('referer', '/signup').form(SIGNUP_FORM);

		assertRedirectedTo(response, '/signup');
		response.assertFlashMessage('inputErrorsBag', { email: ['Un compte existe déjà pour cette adresse'] });
		response.assertFlashMissing('event');
	});

	test('reports a confirmation that differs from the password', async ({ client, assert }) => {
		const response = await client
			.post('/signup')
			.header('referer', '/signup')
			.form({ ...SIGNUP_FORM, passwordConfirmation: 'another-password' });

		assertRedirectedTo(response, '/signup');
		response.assertFlashMessage('inputErrorsBag', {
			passwordConfirmation: ['Les deux mots de passe ne correspondent pas'],
		});
		const adaAccount = await storedUser('ada@example.com');
		assert.isUndefined(adaAccount);
	});

	test('the code opens the application, where the sign-up was going', async ({ client, assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com', false);
		const code = await emailCode(mailer);

		const response = await client
			.post('/verify-email')
			.loginAs(ada)
			.withSession({ redirect: { intendedUrl: '/invitations/a-token' } })
			.form({ code });

		assertRedirectedTo(response, '/invitations/a-token');
		response.assertFlashMessage('event', { name: 'email-verify' });
		const adaAccount = await storedUser('ada@example.com');
		assert.isNotNull(adaAccount?.email_verified_at);
	});

	test('a code is guessed five times at most', async ({ client }) => {
		mail.fake();
		const ada = await createUser('ada@example.com', false);

		for (let attempt = 0; attempt < 5; attempt++) {
			const wrong = await client.post('/verify-email').loginAs(ada).form({ code: 'abcdef' });
			wrong.assertFlashMissing('error');
		}

		const blocked = await client
			.post('/verify-email')
			.loginAs(ada)
			.header('referer', '/verify-email')
			.form({ code: '123456' });

		blocked.assertFlashMessage('error', 'Trop de tentatives, réessaie plus tard');
	});

	test('shows the address the last code went to', async ({ client }) => {
		mail.fake();
		const ada = await createUser('ada@exmaple.com', false);

		const sent = await client.post('/verify-email/send').loginAs(ada).form({ email: 'ada@example.com' });
		const page = await client.get('/verify-email').loginAs(ada).withInertia();

		assertRedirectedTo(sent, '/verify-email');
		page.assertInertiaPropsContains({ email: 'ada@example.com' });
	});

	test('the link of an address change works once, without a session, and counts as no sign-up', async ({ client }) => {
		const ada = await createUser('ada@example.com');
		const mailer = mail.fake();
		const requestEmailChange = await app.container.make(RequestEmailChange);
		await requestEmailChange.execute(ada, { email: 'new@example.com', password: TEST_PASSWORD });
		const link = `/verify-email/${await queuedLink(mailer, /\/verify-email\/(\S+)/)}`;

		const first = await client.get(link);
		const second = await client.get(link);

		assertRedirectedTo(first, '/login');
		first.assertFlashMessage('success', 'Adresse e-mail confirmée');
		first.assertFlashMissing('event');
		second.assertFlashMessage('error', 'Ce lien est invalide ou a expiré');
	});

	test('tells a confirmed account that a link has expired on its account page', async ({ client }) => {
		const ada = await createUser('ada@example.com');

		const response = await client.get('/verify-email/expired').loginAs(ada);

		assertRedirectedTo(response, '/account/connection');
		response.assertFlashMessage('error', 'Ce lien est invalide ou a expiré');
	});

	test('an unverified account only reaches the confirmation notice', async ({ client }) => {
		const user = await createUser('ada@example.com', false);

		const account = await client.get('/account').loginAs(user);
		const notice = await client.get('/verify-email').loginAs(user);

		assertRedirectedTo(account, '/verify-email');
		notice.assertStatus(200);
	});
});
