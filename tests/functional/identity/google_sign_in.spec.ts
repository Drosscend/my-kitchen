import { GoogleDriver } from '@adonisjs/ally/drivers/google';
import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { ResumeSession } from '#identity/actions/resume_session';
import { assertRedirectedTo } from '#tests/helpers/http';
import { resetState } from '#tests/helpers/state';
import { createGoogleUser, createUser, storedUser, TEST_PASSWORD } from '#tests/helpers/users';
import type { ApiResponse } from '@japa/api-client';

const STATE = 'a-state-value';

function fakeGoogleProfile(profile: { sub: string; email: string }) {
	const original = GoogleDriver.prototype.user;
	GoogleDriver.prototype.user = () =>
		Promise.resolve({
			token: { token: 'a-token', type: 'bearer', id_token: '', idToken: '', grantedScopes: [] },
			id: profile.sub,
			nickName: 'Ada Lovelace',
			name: 'Ada Lovelace',
			email: profile.email,
			avatarUrl: null,
			emailVerificationState: 'verified' as const,
			original: { given_name: 'Ada' },
		});

	return () => {
		GoogleDriver.prototype.user = original;
	};
}

async function userOfSession(response: ApiResponse) {
	const resumeSession = await app.container.make(ResumeSession);

	return resumeSession.execute({ sessionId: response.session().auth_web });
}

test.group('Google sign-in', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => mail.restore();
	});

	test('offers Google on the login page', async ({ client }) => {
		const response = await client.get('/login').withInertia();

		response.assertInertiaPropsContains({ canSignInWithGoogle: true });
	});

	test('sends the user to the Google consent page', async ({ client, assert }) => {
		const response = await client.get('/auth/google/redirect');

		response.assertStatus(302);
		const location = new URL(response.header('location') ?? '');
		assert.equal(location.origin, 'https://accounts.google.com');
		assert.equal(location.searchParams.get('client_id'), 'test-client-id');
		assert.equal(location.searchParams.get('redirect_uri'), 'http://localhost:3333/auth/google/callback');
	});

	test('creates the account of a new Google user and logs them in', async ({ client, assert, cleanup }) => {
		cleanup(fakeGoogleProfile({ sub: 'google-ada', email: 'ada@example.com' }));

		const response = await client
			.get(`/auth/google/callback?state=${STATE}&code=a-code`)
			.withEncryptedCookie('google_oauth_state', STATE);

		assertRedirectedTo(response, '/inventory');
		response.assertFlashMessage('event', { name: 'signup-complete', data: { method: 'google' } });
		const adaAccount = await storedUser('ada@example.com');
		const signedIn = await userOfSession(response);
		assert.equal(signedIn?.id, adaAccount?.id);
		assert.equal(adaAccount?.name, 'Ada');
	});

	test('links the confirmed account holding the Google address', async ({ client, assert, cleanup }) => {
		const user = await createUser('ada@example.com');
		cleanup(fakeGoogleProfile({ sub: 'google-ada', email: 'ada@example.com' }));

		const response = await client
			.get(`/auth/google/callback?state=${STATE}&code=a-code`)
			.withEncryptedCookie('google_oauth_state', STATE);

		assertRedirectedTo(response, '/inventory');
		response.assertFlashMissing('event');
		const signedIn = await userOfSession(response);
		assert.equal(signedIn?.id, user.id);
		const adaAccount = await storedUser('ada@example.com');
		assert.equal(adaAccount?.google_id, 'google-ada');
	});

	test('refuses to link an unconfirmed account', async ({ client, cleanup }) => {
		await createUser('ada@example.com', false);
		cleanup(fakeGoogleProfile({ sub: 'google-ada', email: 'ada@example.com' }));

		const response = await client
			.get(`/auth/google/callback?state=${STATE}&code=a-code`)
			.withEncryptedCookie('google_oauth_state', STATE);

		assertRedirectedTo(response, '/login');
		response.assertSessionMissing('auth_web');
		response.assertFlashMessage(
			'error',
			'Un compte existe déjà pour cette adresse sans être confirmé\u00A0: connecte-toi avec ton mot de passe pour la confirmer d’abord',
		);
	});

	test('rejects a callback whose state does not match', async ({ client }) => {
		const response = await client
			.get(`/auth/google/callback?state=${STATE}&code=a-code`)
			.withEncryptedCookie('google_oauth_state', 'another-state');

		assertRedirectedTo(response, '/login');
		response.assertFlashMessage('error', 'La connexion avec Google a échoué, réessaie');
	});

	test('reports a consent the user declined', async ({ client }) => {
		const response = await client
			.get(`/auth/google/callback?state=${STATE}&error=access_denied`)
			.withEncryptedCookie('google_oauth_state', STATE);

		assertRedirectedTo(response, '/login');
		response.assertFlashMessage('error', 'Connexion avec Google annulée');
	});

	test('keeps the authorization code out of the address of a user already signed in', async ({ client }) => {
		const user = await createUser('ada@example.com');

		const response = await client.get(`/auth/google/callback?state=${STATE}&code=a-code`).loginAs(user);

		assertRedirectedTo(response, '/inventory');
	});

	test('links nothing for a signed-in user who did not ask for it', async ({ client, assert, cleanup }) => {
		const user = await createUser('ada@example.com');
		cleanup(fakeGoogleProfile({ sub: 'google-ada', email: 'ada@example.com' }));

		const response = await client
			.get(`/auth/google/callback?state=${STATE}&code=a-code`)
			.withEncryptedCookie('google_oauth_state', STATE)
			.withSession({ google_link_user_id: 'another-user' })
			.loginAs(user);

		assertRedirectedTo(response, '/inventory');
		const adaAccount = await storedUser('ada@example.com');
		assert.isNull(adaAccount?.google_id);
	});

	test('sends a signed-in user to Google and links the account they chose', async ({ client, assert, cleanup }) => {
		const user = await createUser('ada@example.com');
		cleanup(fakeGoogleProfile({ sub: 'google-ada', email: 'ada@gmail.com' }));

		const start = await client.post('/account/google').loginAs(user);

		const callback = await client
			.get(`/auth/google/callback?state=${STATE}&code=a-code`)
			.withEncryptedCookie('google_oauth_state', STATE)
			.withSession({ google_link_user_id: user.id })
			.loginAs(user);

		assert.equal(new URL(start.header('location') ?? '').origin, 'https://accounts.google.com');
		start.assertSession('google_link_user_id', user.id);
		assertRedirectedTo(callback, '/account/connection');
		callback.assertFlashMessage('success', 'Compte Google lié');
		callback.assertSessionMissing('google_link_user_id');
		const adaAccount = await storedUser('ada@example.com');
		assert.equal(adaAccount?.google_id, 'google-ada');
	});

	test('brings back to the account page a user who gives up linking', async ({ client }) => {
		const user = await createUser('ada@example.com');

		const response = await client
			.get(`/auth/google/callback?state=${STATE}&error=access_denied`)
			.withEncryptedCookie('google_oauth_state', STATE)
			.withSession({ google_link_user_id: user.id })
			.loginAs(user);

		assertRedirectedTo(response, '/account/connection');
		response.assertFlashMessage('error', 'Connexion avec Google annulée');
	});

	test('unlinks the Google account', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		await createGoogleUser('ada@example.com');

		const response = await client.delete('/account/google').loginAs(user);

		assertRedirectedTo(response, '/account/connection');
		response.assertFlashMessage('success', 'Compte Google délié');
		const adaAccount = await storedUser('ada@example.com');
		assert.isNull(adaAccount?.google_id);
	});

	test('never logs a Google account in with a password', async ({ client }) => {
		await createGoogleUser('ada@example.com');

		const response = await client.post('/login').form({ email: 'ada@example.com', password: TEST_PASSWORD });

		response.assertFlashMessage('inputErrorsBag', { password: ['Identifiants incorrects'] });
	});
});
