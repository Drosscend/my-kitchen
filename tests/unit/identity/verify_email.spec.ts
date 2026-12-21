import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { RequestEmailChange } from '#identity/actions/request_email_change';
import { VerifyEmail } from '#identity/actions/verify_email';
import EmailChangedMail from '#identity/mails/email_changed_mail';
import { queuedLink, queuedMessageOf } from '#tests/helpers/mail';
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
