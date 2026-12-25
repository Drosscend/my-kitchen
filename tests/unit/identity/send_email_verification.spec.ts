import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { DateTime } from 'luxon';
import { RequestEmailChange } from '#identity/actions/request_email_change';
import { SendEmailVerification } from '#identity/actions/send_email_verification';
import EmailChangeMail from '#identity/mails/email_change_mail';
import EmailVerificationMail from '#identity/mails/email_verification_mail';
import { db } from '#shared/services/db';
import { queuedMessage } from '#tests/helpers/mail';
import { resetState } from '#tests/helpers/state';
import { createUser, TEST_PASSWORD } from '#tests/helpers/users';

function storedTokens() {
	return db.selectFrom('email_verification_tokens').select(['user_id', 'email', 'expires_at']).execute();
}

test.group('E-mail verification links', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => mail.restore();
	});

	test('issues a 24 hour token for the account address, in place of the previous one', async ({ assert }) => {
		const user = await createUser('ada@example.com', false);
		const mailer = mail.fake();
		const sendEmailVerification = await app.container.make(SendEmailVerification);

		const before = new Date();
		const sent = await sendEmailVerification.execute(user);

		assert.isTrue(sent.ok);
		const tokens = await storedTokens();
		assert.lengthOf(tokens, 1);
		const [token] = tokens;
		assert.equal(token.user_id, user.id);
		assert.equal(token.email, 'ada@example.com');
		assert.isAtLeast(token.expires_at.getTime(), DateTime.fromJSDate(before).plus({ days: 1 }).toMillis());
		mailer.mails.assertQueuedCount(EmailVerificationMail, 1);
		const message = await queuedMessage(mailer);
		message.assertTo('ada@example.com');
		message.assertTextIncludes('/verify-email/');
		message.assertSubject('Confirme ton adresse e-mail');
		message.assertHtmlIncludes(/href="[^"]+\/verify-email\/[^"]+"/);
		message.assertHtmlIncludes('Confirmer mon adresse');
		assert.notInclude(message.nodeMailerMessage.html, '@!');
	});

	test('sends nothing to an address already confirmed', async ({ assert }) => {
		const mailer = mail.fake();
		const user = await createUser('ada@example.com');
		const sendEmailVerification = await app.container.make(SendEmailVerification);

		const sent = await sendEmailVerification.execute(user);

		assert.deepEqual(sent, { ok: false, error: { type: 'email_already_verified' } });
		mailer.mails.assertNoneQueued();
	});

	test('confirms the new address of an account that changes it', async ({ assert }) => {
		const mailer = mail.fake();
		const user = await createUser('ada@example.com');
		const requestEmailChange = await app.container.make(RequestEmailChange);

		await requestEmailChange.execute(user, { email: 'new@example.com', password: TEST_PASSWORD });

		const [token] = await storedTokens();
		assert.equal(token.email, 'new@example.com');
		mailer.mails.assertQueuedCount(EmailChangeMail, 1);
		mailer.mails.assertQueuedCount(EmailVerificationMail, 0);
		const message = await queuedMessage(mailer);
		message.assertTo('new@example.com');
		assert.isFalse(message.hasTo('ada@example.com'));
		message.assertSubject('Confirme ta nouvelle adresse e-mail');
		message.assertHtmlIncludes('Confirmer cette adresse');
		message.assertHtmlIncludes('<strong>ada@example.com</strong>');
		message.assertTextIncludes('Elle remplacera ada@example.com');
	});
});
