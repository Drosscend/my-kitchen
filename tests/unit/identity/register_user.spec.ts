import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { errors } from '@vinejs/vine';
import { RegisterUser } from '#identity/actions/register_user';
import EmailVerificationMail from '#identity/mails/email_verification_mail';
import { queuedMessage } from '#tests/helpers/mail';
import { valueOf } from '#tests/helpers/results';
import { resetState } from '#tests/helpers/state';
import { storedUser } from '#tests/helpers/users';

const ADA = {
	name: '  Ada Lovelace  ',
	email: '  ADA@EXAMPLE.COM  ',
	password: 'a-secure-password',
	passwordConfirmation: 'a-secure-password',
};

test.group('RegisterUser', (group) => {
	group.each.setup(async () => {
		await resetState();

		return () => mail.restore();
	});

	test('opens an account to confirm and mails its link', async ({ assert }) => {
		const mailer = mail.fake();
		const registerUser = await app.container.make(RegisterUser);

		const registered = await registerUser.execute(ADA);

		const stored = await storedUser('ada@example.com');
		assert.equal(stored?.id, valueOf(registered).id);
		assert.equal(stored?.name, 'Ada Lovelace');
		assert.notEqual(stored?.password, 'a-secure-password');
		assert.isNull(stored?.email_verified_at);
		mailer.mails.assertQueuedCount(EmailVerificationMail, 1);
		const message = await queuedMessage(mailer);
		message.assertTo('ada@example.com');
	});

	test('mails nothing to an account opened as confirmed', async ({ assert }) => {
		const mailer = mail.fake();
		const registerUser = await app.container.make(RegisterUser);

		await registerUser.execute(ADA, { isEmailVerified: true });

		const stored = await storedUser('ada@example.com');
		assert.isNotNull(stored?.email_verified_at);
		mailer.mails.assertNoneQueued();
	});

	test('refuses a password too short, too long or typed differently', async ({ assert }) => {
		const registerUser = await app.container.make(RegisterUser);

		for (const [password, passwordConfirmation] of [
			['a'.repeat(7), 'a'.repeat(7)],
			['a'.repeat(73), 'a'.repeat(73)],
			['a-secure-password', 'another-password'],
		]) {
			await assert.rejects(
				() => registerUser.execute({ ...ADA, password, passwordConfirmation }),
				errors.E_VALIDATION_ERROR,
			);
		}

		const stored = await storedUser('ada@example.com');
		assert.isUndefined(stored);
	});
});
