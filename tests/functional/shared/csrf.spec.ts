import { test } from '@japa/runner';
import { signUnsubscribeToken } from '#notifications/domain/unsubscribe_token';
import env from '#start/env';
import { issueToken } from '#tests/helpers/mcp';
import { resetState } from '#tests/helpers/state';
import { createUser, TEST_PASSWORD } from '#tests/helpers/users';

const SERVER = `http://${env.get('HOST')}:${env.get('PORT')}`;

/**
 * The api client sends a CSRF token with every request, so these ones go
 * through fetch.
 */
test.group('CSRF token', (group) => {
	group.each.setup(() => resetState());

	test('is required from a page, whose form is sent back without it', async ({ assert }) => {
		await createUser('ada@example.com');

		const response = await fetch(new URL('/login', SERVER), {
			method: 'POST',
			redirect: 'manual',
			headers: { referer: new URL('/login', SERVER).href },
			body: new URLSearchParams({ email: 'ada@example.com', password: TEST_PASSWORD }),
		});

		const { pathname } = new URL(response.headers.get('location') ?? '', SERVER);

		assert.equal(pathname, '/login');
	});

	test('is not asked from the MCP server, the cooking phones nor the mailboxes', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);

		const mcp = await fetch(new URL('/mcp', SERVER), {
			method: 'POST',
			headers: {
				'accept': 'application/json, text/event-stream',
				'authorization': `Bearer ${token}`,
				'content-type': 'application/json',
			},
			body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
		});

		const demo = await fetch(new URL('/cook/demo', SERVER), {
			method: 'POST',
			headers: { 'accept': 'application/json', 'content-type': 'application/json' },
			body: JSON.stringify({ currentStepIndex: 0, activeTimers: {} }),
		});

		const state = await fetch(new URL('/cook/000000/state', SERVER), {
			method: 'PATCH',
			headers: { 'accept': 'application/json', 'content-type': 'application/json' },
			body: JSON.stringify({ currentStepIndex: 1 }),
		});

		const unsubscribe = await fetch(
			new URL(`/notifications/unsubscribe/${signUnsubscribeToken(ada.getIdentifier())}`, SERVER),
			{
				method: 'POST',
			},
		);

		assert.deepEqual([mcp.status, demo.status, state.status, unsubscribe.status], [200, 201, 404, 204]);
	});
});
