import { test } from '@japa/runner';
import env from '#start/env';

test.group('Health', () => {
	test('answers the liveness probe', async ({ client }) => {
		const response = await client.get('/up');

		response.assertStatus(200);
		response.assertTextIncludes('ok');
	});

	test('reports the detailed report when no secret is configured', async ({ client }) => {
		const response = await client.get('/health');

		response.assertStatus(200);
		response.assertBodyContains({ isHealthy: true });
	});

	test('keeps the detailed report for whoever holds the secret', async ({ client, assert, cleanup }) => {
		env.set('MONITORING_SECRET', 'a-secret');
		cleanup(() => env.set('MONITORING_SECRET', ''));

		const guessed = await client.get('/health').header('x-monitoring-secret', 'another');
		const known = await client.get('/health').header('x-monitoring-secret', 'a-secret');

		guessed.assertStatus(200);
		assert.equal(guessed.text(), 'ok');
		known.assertBodyContains({ isHealthy: true });
	});
});
