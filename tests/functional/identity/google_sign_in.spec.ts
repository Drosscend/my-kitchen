import { GoogleDriver } from '@adonisjs/ally/drivers/google';
import { test } from '@japa/runner';
import { assertRedirectedTo } from '#tests/helpers/http';
import { resetState } from '#tests/helpers/state';
import { createGoogleUser, createUser, storedUser, TEST_PASSWORD } from '#tests/helpers/users';

const STATE = 'a-state-value';

/**
 * Replaces the token exchange and the profile request, the only calls
 * that reach Google, with a fixed profile.
 */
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

test.group('Google sign-in', (group) => {
	group.each.setup(() => resetState());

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
		assert.equal(response.session().auth_web.split('.')[0], adaAccount?.id);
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
		assert.equal(response.session().auth_web.split('.')[0], user.id);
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
			"Un compte existe déjà pour cette adresse sans être confirmé : connecte-toi avec ton mot de passe pour la confirmer d'abord",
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

	test('never logs a Google account in with a password', async ({ client }) => {
		await createGoogleUser('ada@example.com');

		const response = await client.post('/login').form({ email: 'ada@example.com', password: TEST_PASSWORD });

		response.assertFlashMessage('inputErrorsBag', { password: ['Identifiants incorrects'] });
	});
});
