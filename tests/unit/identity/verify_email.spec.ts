import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { RequestEmailChange } from '#identity/actions/request_email_change';
import { RequestPasswordReset } from '#identity/actions/request_password_reset';
import { VerifyEmail } from '#identity/actions/verify_email';
import EmailChangedMail from '#identity/mails/email_changed_mail';
import PasswordResetMail from '#identity/mails/password_reset_mail';
import { db } from '#shared/services/db';
import { queuedLink, queuedMessageOf } from '#tests/helpers/mail';
import { overlap } from '#tests/helpers/overlap';
import { resetState } from '#tests/helpers/state';
import { createUser, storedUser, TEST_PASSWORD } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';
import type { FakeMailer } from '@adonisjs/mail';

async function emailChangeToken(mailer: FakeMailer, user: User) {
	const requestEmailChange = await app.container.make(RequestEmailChange);
	await requestEmailChange.execute(user, { email: 'new@example.com', password: TEST_PASSWORD });

	return queuedLink(mailer, /\/verify-email\/(\S+)/);
}

test.group('VerifyEmail', (group) => {
	group.each.setup(async () => {
		await resetState();

		return () => mail.restore();
	});

	test('reports an address taken by another account since the link was sent', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const verifyEmail = await app.container.make(VerifyEmail);
		const token = await emailChangeToken(mailer, ada);
		await createUser('new@example.com');

		const result = await verifyEmail.execute({ token });

		assert.deepEqual(result, { ok: false, error: { type: 'email_already_taken' } });
		const adaAccount = await storedUser('ada@example.com');
		assert.equal(adaAccount?.id, ada.id);
		mailer.mails.assertQueuedCount(EmailChangedMail, 0);
	});

	test('mails the previous address once a new one is confirmed', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const verifyEmail = await app.container.make(VerifyEmail);
		const token = await emailChangeToken(mailer, ada);

		const result = await verifyEmail.execute({ token });

		assert.isTrue(result.ok);
		mailer.mails.assertQueuedCount(EmailChangedMail, 1);
		const message = await queuedMessageOf(mailer, EmailChangedMail);
		message.assertTo('ada@example.com');
		assert.isFalse(message.hasTo('new@example.com'));
		message.assertHtmlIncludes('new@example.com');
	});

	test('cancels the reset link mailed to the previous address', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const verifyEmail = await app.container.make(VerifyEmail);
		const requestPasswordReset = await app.container.make(RequestPasswordReset);
		const token = await emailChangeToken(mailer, ada);
		await requestPasswordReset.execute({ email: 'ada@example.com' });

		await verifyEmail.execute({ token });

		const resetTokens = await db.selectFrom('password_reset_tokens').select('id').execute();
		assert.lengthOf(resetTokens, 0);
	});

	test('sends no reset link to an address the account is leaving', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const verifyEmail = await app.container.make(VerifyEmail);
		const requestPasswordReset = await app.container.make(RequestPasswordReset);
		const token = await emailChangeToken(mailer, ada);

		await overlap(
			() => verifyEmail.execute({ token }),
			() => requestPasswordReset.execute({ email: 'ada@example.com' }),
		);

		mailer.mails.assertQueuedCount(PasswordResetMail, 0);
		const resetTokens = await db.selectFrom('password_reset_tokens').select('id').execute();
		assert.lengthOf(resetTokens, 0);
	});

	test('confirms an address once, even opened twice at the same time', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const verifyEmail = await app.container.make(VerifyEmail);
		const token = await emailChangeToken(mailer, ada);

		const second = await overlap(
			() => verifyEmail.execute({ token }),
			() => verifyEmail.execute({ token }),
		);

		assert.deepEqual(second, { ok: false, error: { type: 'invalid_token' } });
		mailer.mails.assertQueuedCount(EmailChangedMail, 1);
	});

	test('refuses a link that has expired', async ({ assert }) => {
		const mailer = mail.fake();
		await createUser('ada@example.com', false);
		const verifyEmail = await app.container.make(VerifyEmail);
		const token = await queuedLink(mailer, /\/verify-email\/(\S+)/);
		await db
			.updateTable('email_verification_tokens')
			.set({ expires_at: new Date(Date.now() - 1000) })
			.execute();

		const result = await verifyEmail.execute({ token });

		assert.deepEqual(result, { ok: false, error: { type: 'invalid_token' } });
		const adaAccount = await storedUser('ada@example.com');
		assert.isNull(adaAccount?.email_verified_at);
	});

	test('sends no security mail when a signup address is confirmed', async ({ assert }) => {
		const mailer = mail.fake();
		await createUser('ada@example.com', false);
		const verifyEmail = await app.container.make(VerifyEmail);
		const token = await queuedLink(mailer, /\/verify-email\/(\S+)/);

		const result = await verifyEmail.execute({ token });

		assert.isTrue(result.ok);
		mailer.mails.assertQueuedCount(EmailChangedMail, 0);
	});
});
