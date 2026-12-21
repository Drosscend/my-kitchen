import router from '@adonisjs/core/services/router';
import { test } from '@japa/runner';
import { resetState } from '#tests/helpers/state';

/**
 * Open to visitors: the presentation pages, the probes, the guest forms,
 * the links mailed to an address, the failed connection of an assistant,
 * and the cooking session a phone without an account joins by its code.
 */
const publicRoutes = new Set([
	'GET /',
	'GET /recipe-app',
	'GET /expiry-dates',
	'GET /shopping-list',
	'GET /household-sharing',
	'GET /ai-assistant',
	'GET /legal',
	'GET /robots.txt',
	'GET /sitemap.xml',
	'GET /connection-error',
	'GET /up',
	'GET /health',
	'GET /signup',
	'POST /signup',
	'GET /login',
	'POST /login',
	'GET /forgot-password',
	'POST /forgot-password',
	'GET /reset-password/:token',
	'POST /reset-password',
	'GET /auth/google/redirect',
	'GET /auth/google/callback',
	'GET /verify-email/:token',
	'GET /invitations/:token',
	'GET /notifications/unsubscribe/:token',
	'POST /notifications/unsubscribe/:token',
	'GET /cook/join',
	'POST /cook/join',
	'GET /cook/demo',
	'POST /cook/demo',
	'GET /cook/:code',
	'GET /cook/:code/state',
	'PATCH /cook/:code/state',
]);

test.group('Signed out', (group) => {
	group.each.setup(() => resetState());

	test('is asked to sign in on every route but the public ones', async ({ client, assert }) => {
		const routes = Object.values(router.toJSON())
			.flat()
			.flatMap(({ pattern, methods }) => methods.map((method) => ({ pattern, method })))
			.filter(({ pattern, method }) => method !== 'HEAD' && !pattern.startsWith('/.well-known/'))
			.filter(({ pattern, method }) => !publicRoutes.has(`${method} ${pattern}`));

		const openRoutes = [];

		for (const { pattern, method } of routes) {
			const path = pattern.replace(':section', 'inventory').replaceAll(/:\w+/gu, 'unknown');

			const response = await client.request(path, method);
			const isRefused = pattern === '/mcp' ? response.status() === 401 : response.header('location') === '/login';

			if (!isRefused) {
				openRoutes.push(`${method} ${pattern}: ${response.status()}`);
			}
		}

		assert.isAbove(routes.length, 50);
		assert.deepEqual(openRoutes, []);
	});
});
