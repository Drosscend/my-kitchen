import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { RequestPasswordReset } from '#identity/actions/request_password_reset';
import { ResetPassword } from '#identity/actions/reset_password';
import PasswordChangedMail from '#identity/mails/password_changed_mail';
import { db } from '#shared/services/db';
import { queuedLink, queuedMessageOf } from '#tests/helpers/mail';
import { addPushDevice, fakePushSender, restorePushSender } from '#tests/helpers/push';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { FakeMailer } from '@adonisjs/mail';

const NEW_PASSWORD = { password: 'a-new-password', passwordConfirmation: 'a-new-password' };

async function resetToken(mailer: FakeMailer) {
	const requestPasswordReset = await app.container.make(RequestPasswordReset);
	await requestPasswordReset.execute({ email: 'ada@example.com' });

	return queuedLink(mailer, /\/reset-password\/(\S+)/);
}

test.group('ResetPassword', (group) => {
	group.each.setup(async () => {
		await resetState();

		return () => {
			mail.restore();
			restorePushSender();
		};
	});

	test('rejects an unknown or expired token', async ({ assert }) => {
		const mailer = mail.fake();
		await createUser('ada@example.com');
		const resetPassword = await app.container.make(ResetPassword);
		const token = await resetToken(mailer);
		await db
			.updateTable('password_reset_tokens')
			.set({ expires_at: new Date(Date.now() - 1000) })
			.execute();

		const unknown = await resetPassword.execute({ token: 'nope', ...NEW_PASSWORD });
		const expired = await resetPassword.execute({ token, ...NEW_PASSWORD });

		assert.deepEqual(unknown, { ok: false, error: { type: 'invalid_token' } });
		assert.deepEqual(expired, { ok: false, error: { type: 'invalid_token' } });
		mailer.mails.assertQueuedCount(PasswordChangedMail, 0);
	});

	test('mails the account once the password is reset', async ({ assert }) => {
		const mailer = mail.fake();
		await createUser('ada@example.com');
		const resetPassword = await app.container.make(ResetPassword);
		const token = await resetToken(mailer);

		const result = await resetPassword.execute({ token, ...NEW_PASSWORD });

		assert.isTrue(result.ok);
		mailer.mails.assertQueuedCount(PasswordChangedMail, 1);
		const message = await queuedMessageOf(mailer, PasswordChangedMail);
		message.assertTo('ada@example.com');
		message.assertSubject('Ton mot de passe a été modifié');
		message.assertHtmlIncludes('Réinitialiser mon mot de passe');
	});

	test('pushes the change to the devices of the account', async ({ assert }) => {
		const mailer = mail.fake();
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		await addPushDevice(ada, 'https://push.example/one');
		const resetPassword = await app.container.make(ResetPassword);
		const token = await resetToken(mailer);

		await resetPassword.execute({ token, ...NEW_PASSWORD });

		assert.deepEqual(
			sender.sent.map((push) => push.message.title),
			['Ton mot de passe a été modifié'],
		);
	});
});
