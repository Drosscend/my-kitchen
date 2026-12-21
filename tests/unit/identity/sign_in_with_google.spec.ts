import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { SignInWithGoogle } from '#identity/actions/sign_in_with_google';
import GoogleLinkMail from '#identity/mails/google_link_mail';
import { resetState } from '#tests/helpers/state';
import { createGoogleUser, createUser, storedUser } from '#tests/helpers/users';

const profile = {
	googleId: 'google-ada',
	email: 'ada@example.com',
	isEmailVerified: true,
	name: '  Ada  ',
};

test.group('SignInWithGoogle', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => mail.restore();
	});

	test('creates a confirmed account without a password for a new Google user', async ({ assert }) => {
		const signInWithGoogle = await app.container.make(SignInWithGoogle);

		const result = await signInWithGoogle.execute(profile);

		assert.isTrue(result.ok && result.value.isNewAccount);
		const stored = await storedUser('ada@example.com');
		assert.equal(stored?.name, 'Ada');
		assert.equal(stored?.google_id, 'google-ada');
		assert.isNull(stored?.password);
		assert.isNotNull(stored?.email_verified_at);
	});

	test('reads the first name from the address when Google gives none', async ({ assert }) => {
		const signInWithGoogle = await app.container.make(SignInWithGoogle);

		await signInWithGoogle.execute({ ...profile, email: 'grace.hopper@example.com', name: null });

		const graceHopperAccount = await storedUser('grace.hopper@example.com');
		assert.equal(graceHopperAccount?.name, 'Grace');
	});

	test('finds the account by its Google subject, whatever address Google sends', async ({ assert }) => {
		const user = await createGoogleUser('ada@example.com');
		const signInWithGoogle = await app.container.make(SignInWithGoogle);

		const result = await signInWithGoogle.execute({ ...profile, email: 'ada@gmail.com' });

		assert.isTrue(result.ok && !result.value.isNewAccount);
		assert.equal(result.ok && result.value.user.id, user.id);
		const adaAccount = await storedUser('ada@gmail.com');
		assert.isUndefined(adaAccount);
	});

	test('links the confirmed account holding the same address and keeps its password', async ({ assert }) => {
		const mailer = mail.fake();
		const user = await createUser('ada@example.com');
		const signInWithGoogle = await app.container.make(SignInWithGoogle);

		const result = await signInWithGoogle.execute({ ...profile, email: 'ADA@example.com' });

		assert.isTrue(result.ok && !result.value.isNewAccount);
		assert.equal(result.ok && result.value.user.id, user.id);
		const stored = await storedUser('ada@example.com');
		assert.equal(stored?.google_id, 'google-ada');
		assert.isNotNull(stored?.password);
		mailer.mails.assertQueuedCount(GoogleLinkMail, 1);
	});

	test('refuses to link an account whose address was never confirmed', async ({ assert }) => {
		await createUser('ada@example.com', false);
		const signInWithGoogle = await app.container.make(SignInWithGoogle);

		const result = await signInWithGoogle.execute(profile);

		assert.deepEqual(result, { ok: false, error: { type: 'account_email_unverified' } });
		const adaAccount = await storedUser('ada@example.com');
		assert.isNull(adaAccount?.google_id);
	});

	test('refuses a Google address that Google did not verify', async ({ assert }) => {
		const signInWithGoogle = await app.container.make(SignInWithGoogle);

		const result = await signInWithGoogle.execute({ ...profile, isEmailVerified: false });

		assert.deepEqual(result, { ok: false, error: { type: 'google_email_unverified' } });
		const adaAccount = await storedUser('ada@example.com');
		assert.isUndefined(adaAccount);
	});

	test('refuses an account already linked to another Google account', async ({ assert }) => {
		await createGoogleUser('ada@example.com', 'google-former');
		const signInWithGoogle = await app.container.make(SignInWithGoogle);

		const result = await signInWithGoogle.execute(profile);

		assert.deepEqual(result, { ok: false, error: { type: 'email_already_taken' } });
		const adaAccount = await storedUser('ada@example.com');
		assert.equal(adaAccount?.google_id, 'google-former');
	});
});
