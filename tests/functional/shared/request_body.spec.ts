import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { householdPath } from '#tests/helpers/households';
import { errorText, issueToken, rpc, structured } from '#tests/helpers/mcp';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { TestContext } from '@japa/runner/core';

const UNSTORABLE_NAME = 'Fa\0rine\uD83D';

const FLOUR = {
	name: UNSTORABLE_NAME,
	quantity: 1000,
	unit: 'g',
	category: 'starches',
	state: 'dry',
	lowStockThreshold: 0,
};

/**
 * What the server writes to disk while the test runs.
 */
async function uploadsFolder(cleanup: TestContext['cleanup']) {
	const uploads = await mkdtemp(join(tmpdir(), 'my-kitchen-uploads-'));
	const variables = ['TMPDIR', 'TMP', 'TEMP'] as const;
	const previous = variables.map((name) => process.env[name]);

	for (const name of variables) {
		process.env[name] = uploads;
	}

	cleanup(async () => {
		for (const [index, name] of variables.entries()) {
			if (previous[index] === undefined) {
				delete process.env[name];
			} else {
				process.env[name] = previous[index];
			}
		}

		await rm(uploads, { recursive: true });
	});

	return uploads;
}

test.group('Request body', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => mail.restore();
	});

	test('loses the characters Postgres cannot store', async ({ client }) => {
		const ada = await createUser('ada@example.com');
		const path = await householdPath(ada);

		const added = await client.post(`${path}/inventory`).loginAs(ada).json(FLOUR);
		const inventory = await client.get(`${path}/inventory`).loginAs(ada).withInertia();
		const recipe = await client.get(`${path}/recipes/a%00b`).loginAs(ada);

		added.assertStatus(302);
		inventory.assertInertiaPropsContains({ ingredients: [{ name: 'Farine' }] });
		recipe.assertStatus(404);
	});

	test('loses them in the call of an assistant too', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);

		const added = await rpc(client, token, 'tools/call', {
			name: 'add_ingredients',
			arguments: { ingredients: [FLOUR] },
		});

		const unknown = await rpc(client, token, 'tools/call', { name: 'get_recipe', arguments: { id: 'a\0b' } });

		assert.containsSubset(structured(added), { ingredients: [{ name: 'Farine' }] });
		assert.include(errorText(unknown), 'Recette introuvable');
	});

	test('writes no file of an anonymous multipart request to disk', async ({ client, assert, cleanup }) => {
		const uploads = await uploadsFolder(cleanup);

		await client.post('/login').file('photo', Buffer.alloc(1024), { filename: 'photo.jpg' });

		const uploadedFiles = await readdir(uploads);
		assert.deepEqual(uploadedFiles, []);
	});

	test('keeps no picture of a receipt it refuses', async ({ client, assert, cleanup }) => {
		const uploads = await uploadsFolder(cleanup);
		const ada = await createUser('ada@example.com');
		const path = await householdPath(ada);

		const refused = await client
			.post(`${path}/shopping/receipts`)
			.loginAs(ada)
			.file('receipt[]', Buffer.from('no picture'), { filename: 'receipt.jpg' })
			.file('receipt[]', Buffer.from('no picture'), { filename: 'receipt.jpg' });

		const uploadedFiles = await readdir(uploads);
		refused.assertFlashMessage(
			'error',
			'Je n’arrive pas à lire ce ticket. Pose-le à plat, bien éclairé, et prends-le en plusieurs photos s’il est long.',
		);
		assert.deepEqual(uploadedFiles, []);
	});
});
