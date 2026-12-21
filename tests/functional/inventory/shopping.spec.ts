import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { sql } from 'kysely';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import { db } from '#shared/services/db';
import { householdPath, ownHousehold } from '#tests/helpers/households';
import { assertRedirectedTo } from '#tests/helpers/http';
import { addRecipe, BREAD } from '#tests/helpers/recipes';
import { valueOf } from '#tests/helpers/results';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import { today } from '#utils/dates';
import type { User } from '#identity/domain/user';
import type { NewShoppingItem } from '#inventory/domain/shopping_item';

async function addMilk(user: User, quantity = 2) {
	const addIngredient = await app.container.make(AddIngredient);

	const householdId = await ownHousehold(user);

	const result = await addIngredient.execute(user, {
		householdId: householdId.toString(),
		name: 'Lait',
		quantity,
		unit: 'L',
		category: 'dairy',
		state: 'fresh',
		expiresOn: null,
		lowStockThreshold: 1,
	});

	return valueOf(result);
}

async function listItems(user: User, items: NewShoppingItem[]) {
	const addShoppingItems = await app.container.make(AddShoppingItems);
	const householdId = await ownHousehold(user);
	const result = await addShoppingItems.execute(user, { householdId: householdId.toString(), items });

	return valueOf(result).added;
}

async function storedItems(user: User) {
	const householdId = await ownHousehold(user);

	return db
		.selectFrom('shopping_items')
		.select(['id', 'ingredient_id', 'name', 'quantity', 'unit', 'category', 'state', 'in_basket'])
		.where('household_id', '=', householdId.toString())
		.orderBy('created_at')
		.execute();
}

async function storedStock(user: User) {
	const householdId = await ownHousehold(user);

	return db
		.selectFrom('ingredients')
		.innerJoin('ingredient_batches', 'ingredient_batches.ingredient_id', 'ingredients.id')
		.select([
			'ingredients.name',
			'ingredients.unit',
			'ingredient_batches.quantity',
			sql<string | null>`expires_on::text`.as('expiresOn'),
		])
		.where('ingredients.household_id', '=', householdId.toString())
		.orderBy('ingredients.name')
		.orderBy(sql`expires_on asc nulls last`)
		.execute();
}

test.group('Shopping list', (group) => {
	group.each.setup(() => resetState());

	test('recognizes a product of the pantry and keeps one line for it', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const milk = await addMilk(user);

		const path = await householdPath(user);

		const added = await client
			.post(`${path}/shopping`)
			.header('referer', `${path}/shopping`)
			.loginAs(user)
			.form({ name: 'laits' });

		const again = await client.post(`${path}/shopping`).loginAs(user).form({ name: 'Lait' });

		const items = await storedItems(user);

		const page = await client.get(`${path}/shopping`).loginAs(user).withInertia();

		assertRedirectedTo(added, `${path}/shopping`);
		added.assertFlashMessage('listed', { id: items[0].id, name: 'Lait', isAdded: true });
		again.assertFlashMessage('listed', { id: items[0].id, name: 'Lait', isAdded: false });
		assert.lengthOf(items, 1);
		assert.include(items[0], { ingredient_id: milk.id, quantity: 2, unit: 'L', category: 'dairy' });
		page.assertInertiaComponent('shopping/index');
		page.assertInertiaPropsContains({
			items: [{ name: 'Lait', aisle: 'chilled', aisleLabel: 'Frais', isInBasket: false }],
			pantry: [{ name: 'Lait', quantity: 2 }],
		});
	});

	test('fills in a common product and leaves an unknown one to the other aisle', async ({ assert }) => {
		const user = await createUser('ada@example.com');

		await listItems(user, [{ name: 'pommes de terre' }, { name: 'gomasio' }]);

		const [potatoes, gomasio] = await storedItems(user);
		assert.include(potatoes, {
			name: 'Pommes de terre',
			quantity: 1,
			unit: 'kg',
			category: 'vegetables',
			ingredient_id: null,
		});
		assert.include(gomasio, { name: 'Gomasio', quantity: 1, unit: 'piece', category: 'other' });
	});

	test('lists a product when it runs out or falls under its threshold, once', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const milk = await addMilk(user, 3);

		async function adjust(delta: number) {
			const path = await householdPath(user);

			return client.post(`${path}/inventory/${milk.id}/adjust`).loginAs(user).form({ delta });
		}

		const stillEnough = await adjust(-2);
		const low = await adjust(-0.5);
		const items = await storedItems(user);
		const empty = await adjust(-0.5);

		stillEnough.assertFlashMissing('listed');
		low.assertFlashMessage('listed', { id: items[0].id, name: 'Lait', isAdded: true });
		empty.assertFlashMissing('listed');
		const listedOnce = await storedItems(user);
		assert.lengthOf(listedOnce, 1);
		assert.equal(items[0].quantity, 3);

		const path = await householdPath(user);
		await client.delete(`${path}/shopping/${items[0].id}`).loginAs(user);
		await adjust(0);
		const remaining = await storedItems(user);
		assert.lengthOf(remaining, 0);
	});

	test('does not list a product that runs out twice when it was written by hand', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const path = await householdPath(user);
		await client.post(`${path}/shopping`).loginAs(user).form({ name: 'lait' });
		const milk = await addMilk(user, 1);

		await client.post(`${path}/inventory/${milk.id}/adjust`).loginAs(user).form({ delta: -1 });

		const items = await storedItems(user);
		assert.lengthOf(items, 1);
	});

	test('keeps the item when its ingredient is deleted', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const milk = await addMilk(user);
		await listItems(user, [{ name: 'Lait' }]);

		const path = await householdPath(user);
		await client.delete(`${path}/inventory/${milk.id}`).loginAs(user);

		const items = await storedItems(user);
		assert.containsSubset(items, [{ name: 'Lait', ingredient_id: null }]);
	});

	test('puts a removed item back as it was, once', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const [leeks, rice] = await listItems(user, [{ name: 'Poireaux' }, { name: 'Riz' }]);
		const path = await householdPath(user);
		await client
			.patch(`${path}/shopping/${leeks.id}`)
			.loginAs(user)
			.form({ quantity: 6, unit: 'packet', isInBasket: true });

		const removed = await client.delete(`${path}/shopping/${leeks.id}`).loginAs(user);

		const unlisted = removed.flashMessages().unlisted;

		const remaining = await storedItems(user);
		assert.deepEqual(
			remaining.map(({ name }) => name),
			['Riz'],
		);
		assert.containsSubset(unlisted, { name: 'Poireaux', quantity: 6, unit: 'packet' });

		const restored = await client.post(`${path}/shopping/restore`).loginAs(user).json(unlisted);

		const restoredTwice = await client.post(`${path}/shopping/restore`).loginAs(user).json(unlisted);

		const items = await storedItems(user);
		assert.lengthOf(items, 2);
		assert.include(items[0], {
			name: 'Poireaux',
			quantity: 6,
			unit: 'packet',
			category: 'vegetables',
			in_basket: true,
		});
		assert.equal(items[1].id, rice.id);
		assert.include(restored.flashMessages().listed, { id: items[0].id, isAdded: true });
		assert.include(restoredTwice.flashMessages().listed, { id: items[0].id, isAdded: false });
	});

	test('puts an item back linked to its ingredient while it exists', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const milk = await addMilk(user);
		const [item] = await listItems(user, [{ name: 'Lait' }]);

		const path = await householdPath(user);

		const removed = await client.delete(`${path}/shopping/${item.id}`).loginAs(user);

		const unlisted = removed.flashMessages().unlisted;

		const bobPath = await householdPath(bob);
		await client.post(`${bobPath}/shopping/restore`).loginAs(bob).json(unlisted);
		await client.post(`${path}/shopping/restore`).loginAs(user).json(unlisted);

		const items = await storedItems(user);
		assert.containsSubset(items, [{ name: 'Lait', ingredient_id: milk.id }]);
		const bobItems = await storedItems(bob);
		assert.containsSubset(bobItems, [{ name: 'Lait', ingredient_id: null }]);

		const [listed] = await storedItems(user);
		await client.delete(`${path}/shopping/${listed.id}`).loginAs(user);
		await client.delete(`${path}/inventory/${milk.id}`).loginAs(user);
		await client.post(`${path}/shopping/restore`).loginAs(user).json(unlisted);

		const restoredItems = await storedItems(user);
		assert.containsSubset(restoredItems, [{ name: 'Lait', ingredient_id: null }]);
	});

	test('changes the quantity, and the unit only of an item the pantry does not know', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		await addMilk(user);
		const [milk, leeks] = await listItems(user, [{ name: 'Lait' }, { name: 'Poireaux' }]);

		for (const [item, quantity, unit] of [
			[milk, 500, 'mL'],
			[leeks, 6, 'packet'],
		] as const) {
			const path = await householdPath(user);
			await client.patch(`${path}/shopping/${item.id}`).loginAs(user).form({ quantity, unit, isInBasket: true });
		}

		const items = await storedItems(user);
		assert.include(items[0], { name: 'Lait', quantity: 0.5, unit: 'L', in_basket: true });
		assert.include(items[1], { name: 'Poireaux', quantity: 6, unit: 'packet', in_basket: true });
	});

	test('says under the unit that it does not convert to the one of the pantry', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		await addMilk(user);
		const [milk] = await listItems(user, [{ name: 'Lait' }]);
		const path = await householdPath(user);

		const response = await client
			.patch(`${path}/shopping/${milk.id}`)
			.loginAs(user)
			.form({ quantity: 2, unit: 'packet' });

		response.assertFlashMessage('inputErrorsBag', {
			unit: ["Cette unité ne se convertit pas dans celle de l'inventaire"],
		});
		const items = await storedItems(user);
		assert.include(items[0], { name: 'Lait', unit: 'L' });
	});

	test('counts what is left to buy in the new unit of its ingredient', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const milk = await addMilk(user);
		const [item] = await listItems(user, [{ name: 'Lait', amount: { quantity: 3, unit: 'L' } }]);
		const path = await householdPath(user);
		const removed = await client.delete(`${path}/shopping/${item.id}`).loginAs(user);
		await listItems(user, [{ name: 'Lait', amount: { quantity: 3, unit: 'L' } }]);

		await client.patch(`${path}/inventory/${milk.id}`).loginAs(user).form({ unit: 'mL' });
		const [converted] = await storedItems(user);
		await client.delete(`${path}/shopping/${converted.id}`).loginAs(user);
		await client.post(`${path}/shopping/restore`).loginAs(user).json(removed.flashMessages().unlisted);
		const [restored] = await storedItems(user);

		const stock = await storedStock(user);
		assert.containsSubset(stock, [{ name: 'Lait', unit: 'mL', quantity: 2000 }]);
		assert.include(converted, { quantity: 3000, unit: 'mL' });
		assert.include(restored, { quantity: 3000, unit: 'mL' });
	});

	test('puts the purchases on the shelves and empties the basket', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		await addMilk(user);
		const [milk, rice, sponges] = await listItems(user, [{ name: 'Lait' }, { name: 'Riz' }, { name: 'Éponges' }]);

		const path = await householdPath(user);

		const stored = await client
			.post(`${path}/shopping/purchases`)
			.loginAs(user)
			.json({
				purchases: [
					{ id: milk.id, quantity: 4, unit: 'L', category: 'dairy', expiresOn: today() },
					{ id: rice.id, quantity: 1, unit: 'kg', category: 'starches' },
				],
				discarded: [sponges.id],
			});

		assertRedirectedTo(stored, `${path}/shopping`);
		stored.assertFlashMessage('success', "2 produits rangés dans l'inventaire");
		stored.assertFlashMessage('event', { name: 'purchases-store', data: { count: 2 } });
		const items = await storedItems(user);
		assert.lengthOf(items, 0);
		const stock = await storedStock(user);
		assert.deepEqual(stock, [
			{ name: 'Lait', unit: 'L', quantity: 4, expiresOn: today() },
			{ name: 'Lait', unit: 'L', quantity: 2, expiresOn: null },
			{ name: 'Riz', unit: 'kg', quantity: 1, expiresOn: null },
		]);

		const [again] = await listItems(user, [{ name: 'Lait' }]);
		assert.equal(again.quantity, 4);
	});

	test('clears a basket with nothing to discard, or nothing to store', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const [rice, sponges] = await listItems(user, [{ name: 'Riz' }, { name: 'Éponges' }]);

		for (const body of [
			{
				purchases: [{ id: rice.id, quantity: 1, unit: 'kg', category: 'starches' }],
				discarded: [],
			},
			{ purchases: [], discarded: [sponges.id] },
		]) {
			const path = await householdPath(user);

			const response = await client.post(`${path}/shopping/purchases`).loginAs(user).json(body);

			assertRedirectedTo(response, `${path}/shopping`);
		}

		const items = await storedItems(user);
		assert.lengthOf(items, 0);
		const stock = await storedStock(user);
		assert.lengthOf(stock, 1);
	});

	test('stores nothing while a fresh product has no date', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const [rice, leeks] = await listItems(user, [{ name: 'Riz' }, { name: 'Poireaux' }]);

		const path = await householdPath(user);

		const stored = await client
			.post(`${path}/shopping/purchases`)
			.loginAs(user)
			.json({
				purchases: [
					{ id: rice.id, quantity: 1, unit: 'kg', category: 'starches' },
					{ id: leeks.id, quantity: 3, unit: 'piece', category: 'vegetables' },
				],
				discarded: [],
			});

		stored.assertFlashMessage('error', 'Un produit frais demande une date de péremption, ou « Sans date »');
		const items = await storedItems(user);
		assert.lengthOf(items, 2);
		const stock = await storedStock(user);
		assert.lengthOf(stock, 0);
	});

	test('adds what a recipe misses', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const recipe = await addRecipe(user, BREAD);
		await listItems(user, [{ name: 'Eau' }]);

		const path = await householdPath(user);

		const page = await client.get(`${path}/recipes/${recipe.id}`).loginAs(user).withInertia();

		const added = await client
			.post(`${path}/recipes/${recipe.id}/shopping`)
			.loginAs(user)
			.json({ refs: ['flour'] });

		page.assertInertiaPropsContains({
			shopping: [
				{ name: 'Farine', status: 'missing' },
				{ name: 'Eau', status: 'listed' },
			],
		});
		assertRedirectedTo(added, `${path}/recipes/${recipe.id}`);
		added.assertFlashMessage('success', '1 article ajouté aux courses');
		const items = await storedItems(user);
		assert.containsSubset(items, [{ name: 'Farine', quantity: 500, unit: 'g' }]);
	});

	test('adds up a product a recipe names twice, and shortens a name too long for the list', async ({
		client,
		assert,
	}) => {
		const user = await createUser('ada@example.com');

		const recipe = await addRecipe(user, {
			...BREAD,
			ingredients: [
				{ id: 'flour', name: 'Farine', amount: 500, unit: 'g' },
				{ id: 'dusting', name: 'farine', amount: 50, unit: 'g' },
				{ id: 'water', name: 'e'.repeat(150), amount: 1, unit: 'L' },
			],
		});

		const path = await householdPath(user);

		const added = await client
			.post(`${path}/recipes/${recipe.id}/shopping`)
			.loginAs(user)
			.json({ refs: ['flour', 'dusting', 'water'] });

		added.assertFlashMessage('success', '2 articles ajoutés aux courses');
		const items = await storedItems(user);
		assert.sameDeepMembers(
			items.map(({ name, quantity, unit }) => ({ name, quantity, unit })),
			[
				{ name: 'Farine', quantity: 550, unit: 'g' },
				{ name: `E${'e'.repeat(99)}`, quantity: 1, unit: 'L' },
			],
		);
	});

	test('never touches another account', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const [leeks] = await listItems(ada, [{ name: 'Poireaux' }]);
		const recipe = await addRecipe(ada, BREAD);

		const bobPath = await householdPath(bob);

		const updated = await client.patch(`${bobPath}/shopping/${leeks.id}`).loginAs(bob).form({ isInBasket: true });

		await client.delete(`${bobPath}/shopping/${leeks.id}`).loginAs(bob);

		const stored = await client
			.post(`${bobPath}/shopping/purchases`)
			.loginAs(bob)
			.json({
				purchases: [{ id: leeks.id, quantity: 1, unit: 'g', category: 'vegetables', expiresOn: null }],
				discarded: [leeks.id],
			});

		const copied = await client
			.post(`${bobPath}/recipes/${recipe.id}/shopping`)
			.loginAs(bob)
			.json({ refs: ['flour'] });

		updated.assertFlashMessage('error', 'Article introuvable dans la liste de courses');
		stored.assertFlashMessage('error', 'Article introuvable dans la liste de courses');
		copied.assertFlashMessage('error', 'Recette introuvable');
		const adaItems = await storedItems(ada);
		assert.containsSubset(adaItems, [{ name: 'Poireaux', in_basket: false }]);
		const bobItems = await storedItems(bob);
		assert.lengthOf(bobItems, 0);
	});
});
