import router from '@adonisjs/core/services/router';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { db } from '#shared/services/db';
import { inDays } from '#tests/helpers/dates';
import { householdPath, joinHousehold, ownHousehold } from '#tests/helpers/households';
import { addReading } from '#tests/helpers/receipts';
import { addRecipe, BREAD } from '#tests/helpers/recipes';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';

async function storedKitchens() {
	return {
		households: await db.selectFrom('households').selectAll().execute(),
		members: await db.selectFrom('household_members').selectAll().execute(),
		invitations: await db.selectFrom('household_invitations').selectAll().execute(),
		ingredients: await db.selectFrom('ingredients').selectAll().execute(),
		batches: await db.selectFrom('ingredient_batches').selectAll().execute(),
		shoppingItems: await db.selectFrom('shopping_items').selectAll().execute(),
		shoppingPlaces: await db.selectFrom('shopping_places').selectAll().execute(),
		receiptReadings: await db.selectFrom('receipt_readings').selectAll().execute(),
		shoppingTrips: await db.selectFrom('shopping_trips').selectAll().execute(),
		inventorySettings: await db.selectFrom('inventory_settings').selectAll().execute(),
		recipes: await db.selectFrom('recipes').selectAll().execute(),
		expiryWarnings: await db.selectFrom('expiry_warnings').selectAll().execute(),
		cookingSessions: await db.selectFrom('cooking_sessions').selectAll().execute(),
	};
}

test.group('Another household', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => mail.restore();
	});

	test('is not found by a stranger on any of its routes, which change nothing', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const eve = await createUser('eve@example.com');
		await joinHousehold(bob, ada);
		const adaPath = await householdPath(ada);
		const recipe = await addRecipe(ada, BREAD);
		await client.post(`${adaPath}/invitations`).loginAs(ada).form({ email: 'grace@example.com' });
		await client.post(`${adaPath}/shopping`).loginAs(ada).form({ name: 'Lait' });
		await client
			.post(`${adaPath}/inventory`)
			.loginAs(ada)
			.form({
				name: 'Yaourts',
				quantity: 4,
				unit: 'piece',
				category: 'dairy',
				state: 'fresh',
				expiresOn: inDays(3),
			});
		const adaHouseholdId = await ownHousehold(ada);
		const invitation = await db.selectFrom('household_invitations').select('id').executeTakeFirstOrThrow();
		const item = await db.selectFrom('shopping_items').select('id').executeTakeFirstOrThrow();
		const batch = await db.selectFrom('ingredient_batches').select(['id', 'ingredient_id']).executeTakeFirstOrThrow();

		await client.post(`${adaPath}/shopping`).loginAs(ada).form({ name: 'Lessive' });

		const detergent = await db
			.selectFrom('shopping_items')
			.select('id')
			.where('name', '=', 'Lessive')
			.executeTakeFirstOrThrow();

		await client
			.post(`${adaPath}/shopping/purchases`)
			.loginAs(ada)
			.json({ purchases: [], discarded: [detergent.id] });
		const trip = await db.selectFrom('shopping_trips').select('id').executeTakeFirstOrThrow();

		const tripItem = await db.selectFrom('shopping_trip_items').select('id').executeTakeFirstOrThrow();

		const reading = await addReading(ada, adaHouseholdId);

		const ids = new Map([
			['receipts', reading],
			['purchases', trip.id],
			['inventory', batch.ingredient_id],
			['shopping', item.id],
			['recipes', recipe.id],
			['invitations', invitation.id],
			['members', bob.id],
		]);

		const routes = Object.values(router.toJSON())
			.flat()
			.flatMap(({ pattern, methods }) => methods.map((method) => ({ pattern, method })))
			.filter(({ pattern, method }) => method !== 'HEAD' && pattern.startsWith('/households/:household'));

		const before = await storedKitchens();
		const reachedRoutes = [];

		for (const { pattern, method } of routes) {
			const path = pattern
				.replace(':household', adaHouseholdId.toString())
				.replace(/(\w+)\/:id/u, (_, resource: string) => `${resource}/${ids.get(resource)}`)
				.replace(':batchId', batch.id)
				.replace(':itemId', tripItem.id);

			const response = await client.request(path, method).loginAs(eve);

			if (response.status() !== 404) {
				reachedRoutes.push(`${method} ${pattern}: ${response.status()}`);
			}
		}

		const after = await storedKitchens();
		assert.isAbove(routes.length, 30);
		assert.deepEqual(reachedRoutes, []);
		assert.deepEqual(after, before);
	});
});
