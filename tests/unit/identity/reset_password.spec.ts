import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { ChangePassword } from '#identity/actions/change_password';
import { RequestPasswordReset } from '#identity/actions/request_password_reset';
import { ResetPassword } from '#identity/actions/reset_password';
import { VerifyUserCredentials } from '#identity/actions/verify_user_credentials';
import PasswordChangedMail from '#identity/mails/password_changed_mail';
import { db } from '#shared/services/db';
import { queuedLink, queuedMessageOf } from '#tests/helpers/mail';
import { overlap } from '#tests/helpers/overlap';
import { addPushDevice, fakePushSender, restorePushSender } from '#tests/helpers/push';
import { resetState } from '#tests/helpers/state';
import { createUser, TEST_PASSWORD } from '#tests/helpers/users';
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

	test('lets a link change the password once, even used twice at the same time', async ({ assert }) => {
		const mailer = mail.fake();
		await createUser('ada@example.com');
		const resetPassword = await app.container.make(ResetPassword);
		const verifyUserCredentials = await app.container.make(VerifyUserCredentials);
		const token = await resetToken(mailer);

		const second = await overlap(
			() => resetPassword.execute({ token, ...NEW_PASSWORD }),
			() => resetPassword.execute({ token, password: 'another-password', passwordConfirmation: 'another-password' }),
		);

		assert.deepEqual(second, { ok: false, error: { type: 'invalid_token' } });
		const credentials = await verifyUserCredentials.execute({ email: 'ada@example.com', password: 'a-new-password' });
		assert.isTrue(credentials.ok);
		mailer.mails.assertQueuedCount(PasswordChangedMail, 1);
	});

	test('refuses a link used while the password is changed', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const resetPassword = await app.container.make(ResetPassword);
		const changePassword = await app.container.make(ChangePassword);
		const token = await resetToken(mailer);

		const reset = await overlap(
			() => changePassword.execute(ada, { currentPassword: TEST_PASSWORD, ...NEW_PASSWORD, sessionId: 'this-device' }),
			() => resetPassword.execute({ token, password: 'another-password', passwordConfirmation: 'another-password' }),
		);

		assert.deepEqual(reset, { ok: false, error: { type: 'invalid_token' } });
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

	test('signs out every device, which then hears nothing of the change', async ({ assert }) => {
		const mailer = mail.fake();
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		await addPushDevice(ada, 'https://push.example/one');
		const resetPassword = await app.container.make(ResetPassword);
		const token = await resetToken(mailer);

		await resetPassword.execute({ token, ...NEW_PASSWORD });

		const sessions = await db.selectFrom('sessions').select('id').execute();
		assert.lengthOf(sessions, 0);
		assert.lengthOf(sender.sent, 0);
	});
});
