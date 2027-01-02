import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { ConfirmEmailChange } from '#identity/actions/confirm_email_change';
import { RequestEmailChange } from '#identity/actions/request_email_change';
import { RequestPasswordReset } from '#identity/actions/request_password_reset';
import EmailChangeMail from '#identity/mails/email_change_mail';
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

test.group('ConfirmEmailChange', (group) => {
	group.each.setup(async () => {
		await resetState();

		return () => mail.restore();
	});

	test('reports an address taken by another account since the link was sent', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const confirmEmailChange = await app.container.make(ConfirmEmailChange);
		const token = await emailChangeToken(mailer, ada);
		await createUser('new@example.com');

		const result = await confirmEmailChange.execute({ token });

		assert.deepEqual(result, { ok: false, error: { type: 'email_already_taken' } });
		const adaAccount = await storedUser('ada@example.com');
		assert.equal(adaAccount?.id, ada.id);
		mailer.mails.assertQueuedCount(EmailChangedMail, 0);
	});

	test('mails the previous address once a new one is confirmed', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const confirmEmailChange = await app.container.make(ConfirmEmailChange);
		const token = await emailChangeToken(mailer, ada);

		const result = await confirmEmailChange.execute({ token });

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
		const confirmEmailChange = await app.container.make(ConfirmEmailChange);
		const requestPasswordReset = await app.container.make(RequestPasswordReset);
		const token = await emailChangeToken(mailer, ada);
		await requestPasswordReset.execute({ email: 'ada@example.com' });

		await confirmEmailChange.execute({ token });

		const resetTokens = await db.selectFrom('password_reset_tokens').select('id').execute();
		assert.lengthOf(resetTokens, 0);
	});

	test('sends no reset link to an address the account is leaving', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const confirmEmailChange = await app.container.make(ConfirmEmailChange);
		const requestPasswordReset = await app.container.make(RequestPasswordReset);
		const token = await emailChangeToken(mailer, ada);

		await overlap(
			() => confirmEmailChange.execute({ token }),
			() => requestPasswordReset.execute({ email: 'ada@example.com' }),
		);

		mailer.mails.assertQueuedCount(PasswordResetMail, 0);
		const resetTokens = await db.selectFrom('password_reset_tokens').select('id').execute();
		assert.lengthOf(resetTokens, 0);
	});

	test('confirms an address once, even opened twice at the same time', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const confirmEmailChange = await app.container.make(ConfirmEmailChange);
		const token = await emailChangeToken(mailer, ada);

		const second = await overlap(
			() => confirmEmailChange.execute({ token }),
			() => confirmEmailChange.execute({ token }),
		);

		assert.deepEqual(second, { ok: false, error: { type: 'invalid_token' } });
		mailer.mails.assertQueuedCount(EmailChangedMail, 1);
	});

	test('refuses a link that has expired', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const confirmEmailChange = await app.container.make(ConfirmEmailChange);
		const token = await emailChangeToken(mailer, ada);
		await db
			.updateTable('email_verification_tokens')
			.set({ expires_at: new Date(Date.now() - 1000) })
			.execute();

		const result = await confirmEmailChange.execute({ token });

		assert.deepEqual(result, { ok: false, error: { type: 'invalid_token' } });
		const adaAccount = await storedUser('ada@example.com');
		assert.equal(adaAccount?.id, ada.id);
	});

	test('mails the link to the new address only', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');

		await emailChangeToken(mailer, ada);

		const message = await queuedMessageOf(mailer, EmailChangeMail);
		message.assertTo('new@example.com');
		assert.isFalse(message.hasTo('ada@example.com'));
		message.assertSubject('Confirme ta nouvelle adresse e-mail');
		message.assertHtmlIncludes('<strong>ada@example.com</strong>');
	});
});
