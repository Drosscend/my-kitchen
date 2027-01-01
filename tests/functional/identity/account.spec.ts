import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import DepartureMail from '#identity/mails/departure_mail';
import PasswordChangedMail from '#identity/mails/password_changed_mail';
import { assertRedirectedTo } from '#tests/helpers/http';
import { queuedLink, queuedMessage, queuedMessageOf } from '#tests/helpers/mail';
import { resetState } from '#tests/helpers/state';
import { createGoogleUser, createUser, storedUser, TEST_PASSWORD } from '#tests/helpers/users';

test.group('Account', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => mail.restore();
	});

	test('brings a guest back to the page a link of the app asked for', async ({ client }) => {
		const user = await createUser('ada@example.com');

		const guest = await client.get('/recipes').withInertia();

		const login = await client
			.post('/login')
			.withSession({ redirect: { intendedUrl: '/recipes' } })
			.form({ email: user.email, password: TEST_PASSWORD });

		assertRedirectedTo(guest, '/login');
		guest.assertSession('redirect.intendedUrl', '/recipes');
		assertRedirectedTo(login, '/recipes');
	});

	test('shows the account details', async ({ client }) => {
		const user = await createUser('ada@example.com');

		const response = await client.get('/account').loginAs(user).withInertia();

		response.assertStatus(200);
		response.assertInertiaPropsContains({
			account: {
				email: 'ada@example.com',
				name: 'Ada Lovelace',
				hasPassword: true,
				isGoogleLinked: false,
			},
		});
	});

	test('changes the avatar and stays on the page', async ({ client }) => {
		const user = await createUser('ada@example.com');

		const response = await client
			.put('/account/avatar')
			.header('referer', '/account')
			.loginAs(user)
			.form({ avatar: 'pizza' });

		const page = await client.get('/account').loginAs(user).withInertia();

		assertRedirectedTo(response, '/account');
		page.assertInertiaPropsContains({ user: { avatar: 'pizza' } });
	});

	test('refuses an avatar that does not exist', async ({ assert, client }) => {
		const user = await createUser('ada@example.com');

		await client.put('/account/avatar').loginAs(user).form({ avatar: '../logo' });

		const stored = await storedUser('ada@example.com');
		assert.equal(stored?.avatar, user.avatar);
	});

	test('shows the state of each section in the menu', async ({ client }) => {
		const user = await createUser('ada@example.com');

		const response = await client.get('/account/devices').loginAs(user).withInertia();

		response.assertInertiaPropsContains({
			menu: {
				name: 'Ada Lovelace',
				email: 'ada@example.com',
				deviceCount: 1,
				notifiedDeviceCount: 0,
				assistantCount: 0,
			},
		});
	});

	test('tells a Google account it has no password yet', async ({ client }) => {
		const user = await createGoogleUser('ada@example.com');

		const response = await client.get('/account').loginAs(user).withInertia();

		response.assertInertiaPropsContains({
			account: { hasPassword: false, isGoogleLinked: true },
		});
	});

	test('updates the name, the language and the time zone', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');

		const response = await client
			.post('/account/profile')
			.loginAs(user)
			.form({ name: '  Ada  ', locale: 'en', timeZone: 'America/New_York' });

		assertRedirectedTo(response, '/account/profile');
		response.assertFlashMessage('success', 'Profile saved');
		const adaAccount = await storedUser('ada@example.com');
		assert.containsSubset(adaAccount, { name: 'Ada', locale: 'en', time_zone: 'America/New_York' });
	});

	test('refuses a language the application does not speak', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');

		await client.post('/account/profile').loginAs(user).form({ name: 'Ada', locale: 'tlh', timeZone: 'Europe/Paris' });

		const adaAccount = await storedUser('ada@example.com');
		assert.equal(adaAccount?.locale, 'fr');
	});

	test('keeps the first name when the new one is blank', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');

		await client
			.post('/account/profile')
			.loginAs(user)
			.header('referer', '/account')
			.form({ name: '   ', locale: 'en', timeZone: 'Europe/Paris' });

		const adaAccount = await storedUser('ada@example.com');
		assert.equal(adaAccount?.name, 'Ada Lovelace');
	});

	test('changes the address only once the mailed link is confirmed', async ({ client, assert }) => {
		const mailer = mail.fake();
		const user = await createUser('ada@example.com');

		const request = await client
			.post('/account/email')
			.loginAs(user)
			.form({ email: 'new@example.com', password: TEST_PASSWORD });

		assertRedirectedTo(request, '/account/connection');
		const message = await queuedMessage(mailer);
		message.assertTo('new@example.com');
		const newAccount = await storedUser('new@example.com');
		assert.isUndefined(newAccount);

		const token = await queuedLink(mailer, /\/verify-email\/(\S+)/);
		const verified = await client.get(`/verify-email/${token}`).loginAs(user);

		assertRedirectedTo(verified, '/inventory');
		const adaAccount = await storedUser('ada@example.com');
		assert.isUndefined(adaAccount);
		const verifiedAccount = await storedUser('new@example.com');
		assert.equal(verifiedAccount?.id, user.id);
	});

	test('refuses an address change without the right password', async ({ client }) => {
		const mailer = mail.fake();
		const user = await createUser('ada@example.com');

		const response = await client
			.post('/account/email')
			.loginAs(user)
			.form({ email: 'new@example.com', password: 'wrong-password' });

		response.assertFlashMessage('inputErrorsBag', { password: ['Mot de passe incorrect'] });
		mailer.mails.assertNoneQueued();
	});

	test('changes the password and invalidates pending reset links', async ({ client }) => {
		const mailer = mail.fake();
		const user = await createUser('ada@example.com');
		await client.post('/forgot-password').form({ email: 'ada@example.com' });
		const resetToken = await queuedLink(mailer, /\/reset-password\/(\S+)/);

		const change = await client.post('/account/password').loginAs(user).form({
			currentPassword: TEST_PASSWORD,
			password: 'a-new-password',
			passwordConfirmation: 'a-new-password',
		});

		const staleReset = await client.post('/reset-password').form({
			token: resetToken,
			password: 'another-password',
			passwordConfirmation: 'another-password',
		});

		const login = await client.post('/login').form({ email: 'ada@example.com', password: 'a-new-password' });

		change.assertFlashMessage('success', 'Mot de passe modifié');
		assertRedirectedTo(staleReset, '/forgot-password');
		assertRedirectedTo(login, '/inventory');
		mailer.mails.assertQueuedCount(PasswordChangedMail, 1);
		const message = await queuedMessageOf(mailer, PasswordChangedMail);
		message.assertTo('ada@example.com');
	});

	test('a password change signs out the other devices only', async ({ client }) => {
		const user = await createUser('ada@example.com');

		const phone = await client.post('/login').form({ email: user.email, password: TEST_PASSWORD });
		const laptop = await client.post('/login').form({ email: user.email, password: TEST_PASSWORD });
		const before = await client.get('/account').withSession(phone.session());

		await client.post('/account/password').withSession(laptop.session()).form({
			currentPassword: TEST_PASSWORD,
			password: 'a-new-password',
			passwordConfirmation: 'a-new-password',
		});

		const sameDevice = await client.get('/account').withSession(laptop.session());
		const otherDevice = await client.get('/account').withSession(phone.session());

		before.assertStatus(200);
		sameDevice.assertStatus(200);
		assertRedirectedTo(otherDevice, '/login');
	});

	test('a session signed out cannot be opened again with its cookie', async ({ client }) => {
		const user = await createUser('ada@example.com');
		const login = await client.post('/login').form({ email: user.email, password: TEST_PASSWORD });

		const signedOut = await client.post('/logout').withSession(login.session());
		const replay = await client.get('/account').withSession(login.session());

		assertRedirectedTo(signedOut, '/login');
		assertRedirectedTo(replay, '/login');
	});

	test('a password change cancels a pending address change', async ({ client, assert }) => {
		const mailer = mail.fake();
		const user = await createUser('ada@example.com');
		await client.post('/account/email').loginAs(user).form({ email: 'new@example.com', password: TEST_PASSWORD });
		const token = await queuedLink(mailer, /\/verify-email\/(\S+)/);

		await client.post('/account/password').loginAs(user).form({
			currentPassword: TEST_PASSWORD,
			password: 'a-new-password',
			passwordConfirmation: 'a-new-password',
		});
		const stale = await client.get(`/verify-email/${token}`).loginAs(user);

		stale.assertFlashMessage('error', 'Ce lien est invalide ou a expiré');
		const newAccount = await storedUser('new@example.com');
		assert.isUndefined(newAccount);
	});

	test('refuses a password change without the current password', async ({ client }) => {
		const user = await createUser('ada@example.com');

		const response = await client.post('/account/password').loginAs(user).form({
			currentPassword: 'wrong-password',
			password: 'a-new-password',
			passwordConfirmation: 'a-new-password',
		});

		const login = await client.post('/login').form({ email: 'ada@example.com', password: TEST_PASSWORD });

		response.assertFlashMessage('inputErrorsBag', {
			currentPassword: ['Mot de passe actuel incorrect'],
		});
		assertRedirectedTo(login, '/inventory');
	});

	test('deletes the account with the password and ends the session', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');

		const refused = await client.delete('/account').loginAs(user).form({ password: 'wrong-password' });

		const deleted = await client.delete('/account').loginAs(user).form({ password: TEST_PASSWORD });

		refused.assertFlashMessage('inputErrorsBag', { password: ['Mot de passe incorrect'] });
		assertRedirectedTo(deleted, '/login');
		deleted.assertFlashMessage('success', 'Compte supprimé');
		const adaAccount = await storedUser('ada@example.com');
		assert.isUndefined(adaAccount);
	});

	test('mails why an account goes without saying whose it was', async ({ client, assert }) => {
		const mailer = mail.fake();
		const user = await createUser('ada@example.com');

		const deleted = await client
			.delete('/account')
			.loginAs(user)
			.form({ password: TEST_PASSWORD, reason: 'other', comment: ' Trop de <b>saisie</b> ' });

		deleted.assertFlashMessage('event', { name: 'account-delete', data: { reason: 'other' } });
		const message = await queuedMessageOf(mailer, DepartureMail);
		message.assertTo('my-kitchen@kevin-dev.com');
		message.assertTextIncludes('Raison\u00A0: Autre');
		message.assertTextIncludes('Compte ouvert\u00A0: il y a');
		message.assertTextIncludes('Trop de <b>saisie</b>');
		const content = JSON.stringify(message.nodeMailerMessage);
		assert.notInclude(content, 'ada@example.com');
		assert.notInclude(content, 'Lovelace');
	});

	test('mails nothing when the account stays or gives no reason', async ({ client }) => {
		const mailer = mail.fake();
		const user = await createUser('ada@example.com');

		const refused = await client
			.delete('/account')
			.loginAs(user)
			.form({ password: 'wrong-password', reason: 'curious' });

		const skipped = await client.delete('/account').loginAs(user).form({ password: TEST_PASSWORD });

		refused.assertFlashMissing('event');
		skipped.assertFlashMessage('event', { name: 'account-delete', data: { reason: 'none' } });
		mailer.mails.assertNoneQueued();
	});

	test('keeps an account whose reason is not one of the list', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');

		await client.delete('/account').loginAs(user).form({ password: TEST_PASSWORD, reason: 'ada@example.com' });

		const adaAccount = await storedUser('ada@example.com');
		assert.equal(adaAccount?.id, user.id);
	});

	test('lets a Google account set its first password without a current one', async ({ client }) => {
		const user = await createGoogleUser('ada@example.com');

		const response = await client
			.post('/account/password')
			.loginAs(user)
			.form({ password: 'a-new-password', passwordConfirmation: 'a-new-password' });

		const login = await client.post('/login').form({ email: 'ada@example.com', password: 'a-new-password' });

		response.assertFlashMessage('success', 'Mot de passe défini');
		assertRedirectedTo(login, '/inventory');
	});

	test('lets a Google account change its address without a password', async ({ client }) => {
		const mailer = mail.fake();
		const user = await createGoogleUser('ada@example.com');

		const response = await client.post('/account/email').loginAs(user).form({ email: 'new@example.com' });

		assertRedirectedTo(response, '/account/connection');
		const message = await queuedMessage(mailer);
		message.assertTo('new@example.com');
	});

	test('deletes a Google account once its address is typed', async ({ client, assert }) => {
		const user = await createGoogleUser('ada@example.com');

		const refused = await client.delete('/account').loginAs(user).form({ email: 'other@example.com' });

		const deleted = await client.delete('/account').loginAs(user).form({ email: 'ADA@example.com' });

		refused.assertFlashMessage('inputErrorsBag', {
			email: ['L’adresse saisie n’est pas celle du compte'],
		});
		assertRedirectedTo(deleted, '/login');
		const adaAccount = await storedUser('ada@example.com');
		assert.isUndefined(adaAccount);
	});
});
