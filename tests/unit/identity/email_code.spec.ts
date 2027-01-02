import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { ConfirmEmailChange } from '#identity/actions/confirm_email_change';
import { EnterEmailCode } from '#identity/actions/enter_email_code';
import { RequestPasswordReset } from '#identity/actions/request_password_reset';
import { SendEmailCode } from '#identity/actions/send_email_code';
import EmailChangedMail from '#identity/mails/email_changed_mail';
import EmailCodeMail from '#identity/mails/email_code_mail';
import { db } from '#shared/services/db';
import { emailCode, queuedMessageOf } from '#tests/helpers/mail';
import { resetState } from '#tests/helpers/state';
import { createUser, storedUser } from '#tests/helpers/users';

test.group('E-mail codes', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => mail.restore();
	});

	test('confirms the address with the code it received, once', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com', false);
		const enterEmailCode = await app.container.make(EnterEmailCode);
		const code = await emailCode(mailer);

		const first = await enterEmailCode.execute(ada, { code });
		const second = await enterEmailCode.execute(ada, { code });

		assert.isTrue(first.ok);
		assert.deepEqual(second, { ok: false, error: { type: 'invalid_email_code' } });
		const stored = await storedUser('ada@example.com');
		assert.isNotNull(stored?.email_verified_at);
		mailer.mails.assertQueuedCount(EmailChangedMail, 0);
	});

	test('writes the code in the subject and in the mail', async ({ assert }) => {
		const mailer = mail.fake();
		await createUser('ada@example.com', false);

		const code = await emailCode(mailer);
		const message = await queuedMessageOf(mailer, EmailCodeMail);

		message.assertTo('ada@example.com');
		message.assertSubject(`${code} est ton code Mon Garde-Manger`);
		message.assertHtmlIncludes(code);
		message.assertTextIncludes(code);
		assert.notInclude(message.nodeMailerMessage.html, '@!');
	});

	test('refuses the code of another account, an expired one and the one a new one replaced', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com', false);
		const former = await emailCode(mailer);
		const bob = await createUser('bob@example.com', false);
		const sendEmailCode = await app.container.make(SendEmailCode);
		const enterEmailCode = await app.container.make(EnterEmailCode);
		const resent = mail.fake();
		await sendEmailCode.execute(ada, { email: ada.email });
		const current = await emailCode(resent);
		const refused = { ok: false, error: { type: 'invalid_email_code' } };

		const ofAnother = await enterEmailCode.execute(bob, { code: current });
		const replaced = former === current ? refused : await enterEmailCode.execute(ada, { code: former });
		await db
			.updateTable('email_verification_tokens')
			.set({ expires_at: new Date(Date.now() - 1000) })
			.execute();
		const expired = await enterEmailCode.execute(ada, { code: current });

		assert.deepEqual(ofAnother, refused);
		assert.deepEqual(replaced, refused);
		assert.deepEqual(expired, refused);
	});

	test('is no address change link, which nothing keeps from being guessed', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com', false);
		const confirmEmailChange = await app.container.make(ConfirmEmailChange);
		const code = await emailCode(mailer);

		const result = await confirmEmailChange.execute({ token: `${ada.id}:${code}` });

		assert.deepEqual(result, { ok: false, error: { type: 'invalid_token' } });
		const stored = await storedUser('ada@example.com');
		assert.isNull(stored?.email_verified_at);
	});

	test('takes the corrected address once its code is entered, and ends what the mistyped one received', async ({
		assert,
	}) => {
		const ada = await createUser('ada@exmaple.com', false);
		const requestPasswordReset = await app.container.make(RequestPasswordReset);
		await requestPasswordReset.execute({ email: 'ada@exmaple.com' });
		const sendEmailCode = await app.container.make(SendEmailCode);
		const enterEmailCode = await app.container.make(EnterEmailCode);
		const mailer = mail.fake();

		await sendEmailCode.execute(ada, { email: 'ada@example.com' });
		const before = await storedUser('ada@example.com');
		const code = await emailCode(mailer);
		await enterEmailCode.execute(ada, { code });

		assert.isUndefined(before);
		const stored = await storedUser('ada@example.com');
		assert.equal(stored?.id, ada.id);
		const resetTokens = await db.selectFrom('password_reset_tokens').select('id').execute();
		assert.isEmpty(resetTokens);
		mailer.mails.assertQueuedCount(EmailChangedMail, 0);
	});

	test('sends nothing to a confirmed account nor to the address of somebody else', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com', false);
		const sendEmailCode = await app.container.make(SendEmailCode);
		const mailer = mail.fake();

		const confirmed = await sendEmailCode.execute(ada, { email: 'ada@example.com' });
		const taken = await sendEmailCode.execute(bob, { email: 'ada@example.com' });

		assert.deepEqual(confirmed, { ok: false, error: { type: 'email_already_verified' } });
		assert.deepEqual(taken, { ok: false, error: { type: 'email_already_taken' } });
		mailer.mails.assertNoneQueued();
	});

	test('leaves an address to whoever confirmed it first', async ({ assert }) => {
		const ada = await createUser('ada@exmaple.com', false);
		const sendEmailCode = await app.container.make(SendEmailCode);
		const enterEmailCode = await app.container.make(EnterEmailCode);
		const mailer = mail.fake();
		await sendEmailCode.execute(ada, { email: 'ada@example.com' });
		const code = await emailCode(mailer);
		await createUser('ada@example.com');

		const result = await enterEmailCode.execute(ada, { code });

		assert.deepEqual(result, { ok: false, error: { type: 'email_already_taken' } });
	});
});
