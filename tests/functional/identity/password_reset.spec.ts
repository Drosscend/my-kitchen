import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import PasswordResetMail from '#identity/mails/password_reset_mail';
import { assertRedirectedTo } from '#tests/helpers/http';
import { queuedLink } from '#tests/helpers/mail';
import { resetState } from '#tests/helpers/state';
import { createUser, TEST_PASSWORD } from '#tests/helpers/users';

test.group('Password reset', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => mail.restore();
	});

	test('answers the same way for a known and an unknown address', async ({ client }) => {
		const mailer = mail.fake();
		await createUser('ada@example.com');

		const unknown = await client.post('/forgot-password').form({ email: 'nobody@example.com' });

		const known = await client.post('/forgot-password').form({ email: 'ada@example.com' });

		for (const response of [unknown, known]) {
			assertRedirectedTo(response, '/login');
			response.assertFlashMessage('success', 'Si un compte existe pour cette adresse, un e-mail vient d’être envoyé');
		}

		mailer.mails.assertQueuedCount(PasswordResetMail, 1);
	});

	test('mails a link that changes the password once', async ({ client }) => {
		const mailer = mail.fake();
		await createUser('ada@example.com');
		await client.post('/forgot-password').form({ email: 'ada@example.com' });
		const token = await queuedLink(mailer, /\/reset-password\/(\S+)/);
		const form = { token, password: 'a-new-password', passwordConfirmation: 'a-new-password' };

		const reset = await client.post('/reset-password').form(form);
		const replay = await client.post('/reset-password').form(form);

		const oldPassword = await client.post('/login').form({ email: 'ada@example.com', password: TEST_PASSWORD });

		const newPassword = await client.post('/login').form({ email: 'ada@example.com', password: 'a-new-password' });

		assertRedirectedTo(reset, '/login');
		reset.assertFlashMessage('success', 'Mot de passe modifié, tu peux te connecter');
		assertRedirectedTo(replay, '/forgot-password');
		oldPassword.assertFlashMessage('inputErrorsBag', { password: ['Identifiants incorrects'] });
		assertRedirectedTo(newPassword, '/inventory');
	});

	test('signs out every device of the account', async ({ client }) => {
		const mailer = mail.fake();
		await createUser('ada@example.com');
		const login = await client.post('/login').form({ email: 'ada@example.com', password: TEST_PASSWORD });
		await client.post('/forgot-password').form({ email: 'ada@example.com' });
		const token = await queuedLink(mailer, /\/reset-password\/(\S+)/);

		const before = await client.get('/account').withSession(login.session());
		await client
			.post('/reset-password')
			.form({ token, password: 'a-new-password', passwordConfirmation: 'a-new-password' });
		const after = await client.get('/account').withSession(login.session());

		before.assertStatus(200);
		assertRedirectedTo(after, '/login');
	});
});
