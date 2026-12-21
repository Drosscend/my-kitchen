import app from '@adonisjs/core/services/app';
import Provider from 'oidc-provider';

/**
 * Hands the authorization server to the Actions that ask for it.
 */
app.container.singleton(Provider, async () => {
	const { oauthProvider } = await import('#app/oauth/provider');

	return oauthProvider;
});
