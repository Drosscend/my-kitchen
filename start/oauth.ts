import app from '@adonisjs/core/services/app';
import Provider from 'oidc-provider';

app.container.singleton(Provider, async () => {
	const { oauthProvider } = await import('#app/oauth/provider');

	return oauthProvider;
});
