import app from '@adonisjs/core/services/app';
import { defineConfig, stores } from '@adonisjs/session';
import { SESSION_VALIDITY_DAYS } from '#identity/domain/session';
import env from '#start/env';

const sessionConfig = defineConfig({
	enabled: true,
	cookieName: 'adonis-session',
	clearWithBrowser: false,
	age: `${SESSION_VALIDITY_DAYS} days`,
	cookie: {
		path: '/',
		httpOnly: true,
		secure: app.inProduction,
		sameSite: 'lax',
	},
	store: env.get('SESSION_DRIVER'),
	stores: {
		cookie: stores.cookie(),
	},
});

export default sessionConfig;
