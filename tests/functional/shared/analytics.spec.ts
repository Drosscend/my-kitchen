import { runInNewContext } from 'node:vm';
import { test } from '@japa/runner';
import edge from 'edge.js';

test.group('Analytics', () => {
	test('never receives the secret or the identifiers of an address', async ({ client, assert, cleanup }) => {
		const { umamiScriptUrl, umamiWebsiteId } = edge.globals;
		edge.global('umamiScriptUrl', 'https://analytics.example.com/script.js');
		edge.global('umamiWebsiteId', 'a-website');
		cleanup(() => {
			edge.global('umamiScriptUrl', umamiScriptUrl);
			edge.global('umamiWebsiteId', umamiWebsiteId);
		});

		const page = await client.get('/login');
		const [, script] = /<script nonce="[^"]*">([^<]+)<\/script>/u.exec(page.text()) ?? [];

		const sent = (url: string, referrer: string) =>
			runInNewContext(`${script}; withoutSecrets('event', payload)`, { payload: { name: 'a-name', url, referrer } });

		assert.include(page.text(), 'data-before-send="withoutSecrets"');

		const addresses = [
			['/reset-password/a-secret', '/reset-password/:token'],
			['/verify-email/a-secret', '/verify-email/:token'],
			['/invitations/a-secret?utm_source=mail', '/invitations/:token?utm_source=mail'],
			['/notifications/unsubscribe/a-secret', '/notifications/unsubscribe/:token'],
			['/cook/123456', '/cook/:code'],
			['/auth/google/callback?code=a-secret&state=a-state', '/auth/google/callback'],
			['/households/h6w1xgo55bytyu7opb5wv9d4', '/households/:id'],
			['/households/h6w1xgo55bytyu7opb5wv9d4/shopping?a=b', '/households/:id/shopping?a=b'],
			[
				'/households/h6w1xgo55bytyu7opb5wv9d4/recipes/a5qzyz0y7xtojc2lboy0e5ac/edit',
				'/households/:id/recipes/:id/edit',
			],
			['/households/h6w1xgo55bytyu7opb5wv9d4/recipes/new', '/households/:id/recipes/new'],
			['/cook/join', '/cook/join'],
			['/login?utm_source=linkedin', '/login?utm_source=linkedin'],
			['', ''],
		];

		for (const [address, redacted] of addresses) {
			assert.deepEqual(
				{ ...sent(`https://example.com${address}`, address) },
				{ name: 'a-name', url: `https://example.com${redacted}`, referrer: redacted },
			);
		}
	});
});
