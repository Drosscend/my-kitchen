import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { assertRedirectedTo } from '#tests/helpers/http';
import { queuedLink, queuedMessage } from '#tests/helpers/mail';
import { resetState } from '#tests/helpers/state';
import { createUser, storedUser } from '#tests/helpers/users';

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

	test('creates an unverified account and queues the confirmation link', async ({ client, assert }) => {
		const mailer = mail.fake();

		const response = await client.post('/signup').form(SIGNUP_FORM);

		assertRedirectedTo(response, '/verify-email');
		response.assertFlashMessage('event', { name: 'signup-complete', data: { method: 'email' } });
		const adaAccount = await storedUser('ada@example.com');
		assert.isNull(adaAccount?.email_verified_at);
		const message = await queuedMessage(mailer);
		message.assertTo('ada@example.com');
		message.assertTextIncludes('/verify-email/');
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

	test('the confirmation link verifies the address once', async ({ client, assert }) => {
		const mailer = mail.fake();
		await client.post('/signup').form(SIGNUP_FORM);
		const link = `/verify-email/${await queuedLink(mailer, /\/verify-email\/(\S+)/)}`;

		const first = await client.get(link);
		const second = await client.get(link);

		assertRedirectedTo(first, '/login');
		first.assertFlashMessage('success', 'Adresse e-mail confirmée');
		first.assertFlashMessage('event', { name: 'email-verify' });
		second.assertFlashMessage('error', 'Ce lien est invalide ou a expiré');
		second.assertFlashMissing('event');
		const adaAccount = await storedUser('ada@example.com');
		assert.isNotNull(adaAccount?.email_verified_at);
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
