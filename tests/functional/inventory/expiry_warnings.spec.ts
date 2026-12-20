import { test } from '@japa/runner';
import { db } from '#shared/services/db';
import { inDays } from '#tests/helpers/dates';
import { householdPath, joinHousehold, ownHousehold } from '#tests/helpers/households';
import { assertRedirectedTo } from '#tests/helpers/http';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';

async function storedWarnings(user: User) {
	const householdId = await ownHousehold(user);

	return db
		.selectFrom('expiry_warnings')
		.select(['category', 'perishable_days', 'shelf_stable_days'])
		.where('household_id', '=', householdId.toString())
		.execute();
}

test.group('Expiry warnings', (group) => {
	group.each.setup(() => resetState());

	test('grades the pantry against the warning days the user set', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const path = await householdPath(user);
		await client
			.post(`${path}/inventory`)
			.loginAs(user)
			.withCsrfToken()
			.form({
				name: 'Yaourts',
				quantity: 4,
				unit: 'piece',
				category: 'dairy',
				state: 'fresh',
				lowStockThreshold: 0,
				expiresOn: inDays(5),
			})
			.redirects(0);

		const before = await client.get(`${path}/inventory`).loginAs(user).withInertia();

		before.assertInertiaPropsContains({ ingredients: [{ expiryStatus: 'ok' }] });

		const response = await client
			.put(`${path}/expiry-warnings`)
			.loginAs(user)
			.withCsrfToken()
			.json({
				warnings: [
					{ category: 'dairy', perishable: 7, shelfStable: null },
					{ category: 'meat', perishable: null, shelfStable: null },
				],
			})
			.redirects(0);

		assertRedirectedTo(response, path);
		const warnings = await storedWarnings(user);
		assert.deepEqual(warnings, [{ category: 'dairy', perishable_days: 7, shelf_stable_days: null }]);

		const after = await client.get(`${path}/inventory`).loginAs(user).withInertia();

		after.assertInertiaPropsContains({ ingredients: [{ expiryStatus: 'soon' }] });

		const household = await client.get(path).loginAs(user).withInertia();

		household.assertInertiaPropsContains({
			expiryWarnings: [{ category: 'dairy', custom: { perishable: 7, shelfStable: null } }],
		});
	});

	test('puts every warning back to its default', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const path = await householdPath(user);
		await client
			.put(`${path}/expiry-warnings`)
			.loginAs(user)
			.withCsrfToken()
			.json({ warnings: [{ category: 'dairy', perishable: 7, shelfStable: 20 }] })
			.redirects(0);

		await client.put(`${path}/expiry-warnings`).loginAs(user).withCsrfToken().json({ warnings: [] }).redirects(0);

		const warnings = await storedWarnings(user);
		assert.lengthOf(warnings, 0);
	});

	test('lets only the creator of a household change its warning days', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await joinHousehold(bob, ada);

		const adaPath = await householdPath(ada);

		const response = await client
			.put(`${adaPath}/expiry-warnings`)
			.loginAs(bob)
			.withCsrfToken()
			.json({ warnings: [{ category: 'dairy', perishable: 7, shelfStable: null }] })
			.redirects(0);

		response.assertFlashMessage('error', 'Seul le créateur du foyer peut le gérer');
		const adaWarnings = await storedWarnings(ada);
		assert.lengthOf(adaWarnings, 0);
	});

	test('refuses a delay outside whole days between 0 and 365', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');

		for (const perishable of [-1, 366, 2.5]) {
			const path = await householdPath(user);
			await client
				.put(`${path}/expiry-warnings`)
				.loginAs(user)
				.withCsrfToken()
				.json({ warnings: [{ category: 'dairy', perishable, shelfStable: null }] })
				.redirects(0);
		}

		const warnings = await storedWarnings(user);
		assert.lengthOf(warnings, 0);
	});
});
