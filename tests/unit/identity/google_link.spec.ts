import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { LinkGoogleAccount } from '#identity/actions/link_google_account';
import { UnlinkGoogleAccount } from '#identity/actions/unlink_google_account';
import GoogleLinkMail from '#identity/mails/google_link_mail';
import { queuedMessageOf } from '#tests/helpers/mail';
import { resetState } from '#tests/helpers/state';
import { createGoogleUser, createUser, storedUser } from '#tests/helpers/users';

test.group('Google link', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => mail.restore();
	});

	test('links a Google account and tells the owner', async ({ assert }) => {
		const mailer = mail.fake();
		const user = await createUser('ada@example.com');
		const linkGoogleAccount = await app.container.make(LinkGoogleAccount);

		const result = await linkGoogleAccount.execute(user, { googleId: 'google-ada' });

		assert.isTrue(result.ok);
		const adaAccount = await storedUser('ada@example.com');
		assert.equal(adaAccount?.google_id, 'google-ada');
		const message = await queuedMessageOf(mailer, GoogleLinkMail);
		message.assertTo('ada@example.com');
		message.assertSubject('Un compte Google est lié à ton compte');
	});

	test('refuses the Google account of someone else', async ({ assert }) => {
		await createGoogleUser('grace@example.com', 'google-grace');
		const mailer = mail.fake();
		const user = await createUser('ada@example.com');
		const linkGoogleAccount = await app.container.make(LinkGoogleAccount);

		const result = await linkGoogleAccount.execute(user, { googleId: 'google-grace' });

		assert.deepEqual(result, { ok: false, error: { type: 'google_account_taken' } });
		const adaAccount = await storedUser('ada@example.com');
		const graceAccount = await storedUser('grace@example.com');
		assert.isNull(adaAccount?.google_id);
		assert.equal(graceAccount?.google_id, 'google-grace');
		mailer.mails.assertNotQueued(GoogleLinkMail);
	});

	test('never replaces a link', async ({ assert }) => {
		const user = await createGoogleUser('ada@example.com', 'google-former');
		const linkGoogleAccount = await app.container.make(LinkGoogleAccount);

		const result = await linkGoogleAccount.execute(user, { googleId: 'google-ada' });

		assert.deepEqual(result, { ok: false, error: { type: 'google_already_linked' } });
		const adaAccount = await storedUser('ada@example.com');
		assert.equal(adaAccount?.google_id, 'google-former');
	});

	test('unlinks an account that has a password and tells the owner', async ({ assert }) => {
		await createUser('ada@example.com');
		const user = await createGoogleUser('ada@example.com');
		const mailer = mail.fake();
		const unlinkGoogleAccount = await app.container.make(UnlinkGoogleAccount);

		const result = await unlinkGoogleAccount.execute(user);
		const again = await unlinkGoogleAccount.execute(user);

		assert.isTrue(result.ok);
		assert.deepEqual(again, { ok: false, error: { type: 'google_not_linked' } });
		const adaAccount = await storedUser('ada@example.com');
		assert.isNull(adaAccount?.google_id);
		assert.isNotNull(adaAccount?.password);
		mailer.mails.assertQueuedCount(GoogleLinkMail, 1);
		const message = await queuedMessageOf(mailer, GoogleLinkMail);
		message.assertSubject('Ton compte Google est délié');
	});

	test('keeps the only way in of an account without a password', async ({ assert }) => {
		const user = await createGoogleUser('ada@example.com');
		const unlinkGoogleAccount = await app.container.make(UnlinkGoogleAccount);

		const result = await unlinkGoogleAccount.execute(user);

		assert.deepEqual(result, { ok: false, error: { type: 'password_required' } });
		const adaAccount = await storedUser('ada@example.com');
		assert.equal(adaAccount?.google_id, 'google-ada');
	});
});
