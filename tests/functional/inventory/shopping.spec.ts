import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { sql } from 'kysely';
import { ok } from '#core/result';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import { db } from '#shared/services/db';
import { inDays } from '#tests/helpers/dates';
import { householdPath, ownHousehold } from '#tests/helpers/households';
import { assertRedirectedTo } from '#tests/helpers/http';
import { fakeReceiptReader, RECEIPT, restoreReceiptReader } from '#tests/helpers/receipts';
import { addRecipe, BREAD } from '#tests/helpers/recipes';
import { valueOf } from '#tests/helpers/results';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';
import type { AmountInput } from '#inventory/domain/amount';
import type { NewShoppingItem } from '#inventory/domain/shopping_item';

/**
 * What the server recognises a photo by, whatever its name.
 */
const JPEG_START = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);

async function addMilk(user: User, quantity = 2000) {
	const addIngredient = await app.container.make(AddIngredient);

	const householdId = await ownHousehold(user);

	const result = await addIngredient.execute(user, {
		householdId: householdId.toString(),
		name: 'Lait',
		quantity,
		unit: 'mL',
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
		.select([
			'id',
			'ingredient_id',
			'name',
			'quantity',
			'needed_quantity',
			'needed_unit',
			'unit',
			'container',
			'size',
			'category',
			'state',
			'taken_quantity',
			'taken_container',
		])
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
		added.assertFlashMessage('listed', {
			id: items[0].id,
			name: 'Lait',
			ingredientId: milk.id,
			isAdded: true,
		});
		again.assertFlashMessage('listed', {
			id: items[0].id,
			name: 'Lait',
			ingredientId: milk.id,
			isAdded: false,
		});
		assert.lengthOf(items, 1);
		assert.include(items[0], { ingredient_id: milk.id, quantity: null, category: 'dairy' });
		page.assertInertiaComponent('shopping/index');
		page.assertInertiaPropsContains({
			items: [{ name: 'Lait', aisle: 'chilled', wanted: { unit: 'mL' }, taken: null, stock: [{ quantity: 2000 }] }],
			pantry: [{ name: 'Lait', quantity: 2000 }],
		});
	});

	test('fills in a common product and leaves an unknown one to the other aisle', async ({ assert }) => {
		const user = await createUser('ada@example.com');

		await listItems(user, [{ name: 'pommes de terre' }, { name: 'bidule' }]);

		const [potatoes, unknown] = await storedItems(user);
		assert.include(potatoes, {
			name: 'Pommes de terre',
			quantity: null,
			category: 'vegetables',
			ingredient_id: null,
		});
		assert.include(unknown, { name: 'Bidule', category: 'other' });
	});

	test('lists a product when it runs out or falls under its threshold, once', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const milk = await addMilk(user, 3);

		async function adjust(delta: number) {
			const path = await householdPath(user);

			const batch = await db
				.selectFrom('ingredient_batches')
				.select('id')
				.where('ingredient_id', '=', milk.id)
				.executeTakeFirstOrThrow();

			return client.post(`${path}/inventory/${milk.id}/batches/${batch.id}/adjust`).loginAs(user).form({ delta });
		}

		const stillEnough = await adjust(-2);
		const low = await adjust(-0.5);
		const items = await storedItems(user);
		const empty = await adjust(-0.5);

		stillEnough.assertFlashMissing('listed');
		low.assertFlashMessage('listed', {
			id: items[0].id,
			name: 'Lait',
			ingredientId: milk.id,
			isAdded: true,
		});
		empty.assertFlashMissing('listed');
		const listedOnce = await storedItems(user);
		assert.lengthOf(listedOnce, 1);
		assert.isNull(items[0].quantity);

		const path = await householdPath(user);
		await client.delete(`${path}/shopping/${items[0].id}`).loginAs(user);
		await client.patch(`${path}/inventory/${milk.id}`).loginAs(user).form({ name: 'Lait entier' });
		const remaining = await storedItems(user);
		assert.lengthOf(remaining, 0);
	});

	test('does not list a product that runs out twice when it was written by hand', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const path = await householdPath(user);
		await client.post(`${path}/shopping`).loginAs(user).form({ name: 'lait' });
		const milk = await addMilk(user, 1);

		await client.patch(`${path}/inventory/${milk.id}`).loginAs(user).form({ quantity: 0 });

		const items = await storedItems(user);
		assert.lengthOf(items, 1);
	});

	test('keeps the item when its ingredient is deleted', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const milk = await addMilk(user);
		await listItems(user, [{ name: 'Lait' }]);

		const path = await householdPath(user);
		await client
			.patch(`${path}/inventory/${milk.id}`)
			.loginAs(user)
			.form({ name: 'Lait d’avoine', category: 'drinks' });
		await client.delete(`${path}/inventory/${milk.id}`).loginAs(user);

		const items = await storedItems(user);
		assert.containsSubset(items, [{ name: 'Lait d’avoine', category: 'drinks', ingredient_id: null }]);
	});

	test('puts a removed item back as it was, once', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const [leeks, rice] = await listItems(user, [{ name: 'Poireaux' }, { name: 'Riz' }]);
		const path = await householdPath(user);
		await client
			.patch(`${path}/shopping/${leeks.id}`)
			.loginAs(user)
			.json({
				wanted: { quantity: 6, unit: 'piece', container: 'packet' },
				taken: { quantity: 5, unit: 'piece', container: 'packet' },
			});

		const removed = await client.delete(`${path}/shopping/${leeks.id}`).loginAs(user);

		const unlisted = removed.flashMessages().unlisted;

		const remaining = await storedItems(user);
		assert.deepEqual(
			remaining.map(({ name }) => name),
			['Riz'],
		);
		assert.containsSubset(unlisted, { name: 'Poireaux', wanted: { quantity: 6 }, taken: { quantity: 5 } });

		const restored = await client.post(`${path}/shopping/restore`).loginAs(user).json(unlisted);

		const restoredTwice = await client.post(`${path}/shopping/restore`).loginAs(user).json(unlisted);

		const items = await storedItems(user);
		const [back] = items.filter(({ id }) => id !== rice.id);
		assert.lengthOf(items, 2);
		assert.include(back, {
			name: 'Poireaux',
			quantity: 6,
			unit: 'piece',
			container: 'packet',
			category: 'vegetables',
			taken_quantity: 5,
			taken_container: 'packet',
		});
		assert.include(restored.flashMessages().listed, { id: back.id, isAdded: true });
		assert.include(restoredTwice.flashMessages().listed, { id: back.id, isAdded: false });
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

	test('keeps apart what is wanted and what is taken', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const [leeks] = await listItems(user, [{ name: 'Poireaux' }]);
		const path = await householdPath(user);

		const change = (body: { wanted?: AmountInput | null; taken?: AmountInput | null }) =>
			client.patch(`${path}/shopping/${leeks.id}`).loginAs(user).json(body);

		await change({ taken: { quantity: 4, unit: 'piece' } });
		const [taken] = await storedItems(user);
		await change({ wanted: { quantity: 6, unit: 'piece' }, taken: null });
		const [wanted] = await storedItems(user);
		const refused = await change({ taken: { quantity: 4, unit: 'piece', container: 'packet', size: 500 } });

		assert.include(taken, { quantity: null, taken_quantity: 4 });
		assert.include(wanted, { quantity: 6, taken_quantity: null });
		refused.assertFlashMessage(
			'error',
			'Compte en pièces un contenant sans taille, en grammes ou en millilitres un contenant dont tu donnes la taille',
		);
	});

	test('says a new name is already listed, or comes from the pantry', async ({ client }) => {
		const user = await createUser('ada@example.com');
		await addMilk(user);
		const [butter, typo, milk] = await listItems(user, [{ name: 'Beurre' }, { name: 'Bure' }, { name: 'Lait' }]);
		const path = await householdPath(user);

		const rename = (id: string, name: string) => client.patch(`${path}/shopping/${id}`).loginAs(user).json({ name });

		const merged = await rename(typo.id, 'Beurre');
		const refused = await rename(milk.id, 'Lait d’avoine');

		merged.assertFlashMessage('listed', { id: butter.id, name: 'Beurre', ingredientId: null, isAdded: false });
		refused.assertFlashMessage('error', 'Ce produit est dans le garde-manger : renomme-le là-bas');
	});

	test('lists apart two products only an accent tells apart', async ({ assert }) => {
		const user = await createUser('ada@example.com');

		await listItems(user, [{ name: 'Pâtes' }, { name: 'Pâté' }]);
		await listItems(user, [{ name: 'pâté' }]);

		const items = await storedItems(user);
		assert.sameMembers(
			items.map(({ name }) => name),
			['Pâtes', 'Pâté'],
		);
	});

	test('moves an item to another aisle', async ({ client }) => {
		const user = await createUser('ada@example.com');

		const [milk, steaks] = await listItems(user, [
			{ name: 'Lait', category: 'dairy' },
			{ name: 'Steaks', category: 'meat' },
		]);

		const path = await householdPath(user);

		const moved = await client
			.put(`${path}/shopping/${milk.id}/place`)
			.loginAs(user)
			.json({ aisle: 'grocery', previousId: null });

		const page = await client.get(`${path}/shopping`).loginAs(user).withInertia();

		assertRedirectedTo(moved, `${path}/shopping`);
		page.assertInertiaPropsContains({
			items: [
				{ id: steaks.id, aisle: 'chilled' },
				{ id: milk.id, aisle: 'grocery', category: 'dairy' },
			],
		});
	});

	test('counts an item in what it is bought in, whatever the unit of its ingredient', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		await addMilk(user);
		const [milk] = await listItems(user, [{ name: 'Lait' }]);
		const path = await householdPath(user);

		await client
			.patch(`${path}/shopping/${milk.id}`)
			.loginAs(user)
			.json({ wanted: { quantity: 6000, unit: 'mL', container: 'carton', size: 1000 } });
		const [carton] = await storedItems(user);
		const removed = await client.delete(`${path}/shopping/${milk.id}`).loginAs(user);
		await client.post(`${path}/shopping/restore`).loginAs(user).json(removed.flashMessages().unlisted);
		const [restored] = await storedItems(user);

		assert.include(carton, { quantity: 6000, unit: 'mL', container: 'carton', size: 1000 });
		assert.include(restored, { quantity: 6000, unit: 'mL', container: 'carton', size: 1000 });
	});

	test('lists rolls, takes them and stores them', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const [paper] = await listItems(user, [{ name: 'Papier toilette' }]);
		const path = await householdPath(user);
		const rolls = { quantity: 12, unit: 'piece', container: 'roll' } as const;

		await client.patch(`${path}/shopping/${paper.id}`).loginAs(user).json({ wanted: rolls, taken: rolls });
		const [taken] = await storedItems(user);
		await client
			.post(`${path}/shopping/purchases`)
			.loginAs(user)
			.json({ purchases: [{ id: paper.id, amount: rolls, category: 'household' }], discarded: [] });

		assert.include(taken, { container: 'roll', taken_quantity: 12, taken_container: 'roll' });
		const stock = await storedStock(user);
		assert.containsSubset(stock, [{ name: 'Papier toilette', unit: 'piece', quantity: 12 }]);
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
					{ id: milk.id, amount: { quantity: 4000, unit: 'mL' }, expiresOn: inDays(0) },
					{ id: rice.id, amount: { quantity: 1000, unit: 'g' }, category: 'starches' },
				],
				discarded: [sponges.id],
			});

		assertRedirectedTo(stored, `${path}/shopping`);
		assert.include(stored.flashMessages().purchased, { count: 2 });
		stored.assertFlashMessage('event', { name: 'purchases-store', data: { count: 2 } });
		const items = await storedItems(user);
		assert.lengthOf(items, 0);
		const stock = await storedStock(user);
		assert.deepEqual(stock, [
			{ name: 'Lait', unit: 'mL', quantity: 4000, expiresOn: inDays(0) },
			{ name: 'Lait', unit: 'mL', quantity: 2000, expiresOn: null },
			{ name: 'Riz', unit: 'g', quantity: 1000, expiresOn: null },
		]);
	});

	test('clears a basket with nothing to discard, or nothing to store', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const [rice, sponges] = await listItems(user, [{ name: 'Riz' }, { name: 'Éponges' }]);

		for (const body of [
			{
				purchases: [{ id: rice.id, amount: { quantity: 1000, unit: 'g' }, category: 'starches' }],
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

	test('stores what is in the basket, and a fresh product without its date', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const [leeks] = await listItems(user, [{ name: 'Poireaux' }]);
		const path = await householdPath(user);
		await client
			.patch(`${path}/shopping/${leeks.id}`)
			.loginAs(user)
			.json({ taken: { quantity: 3, unit: 'piece' } });

		await client
			.post(`${path}/shopping/purchases`)
			.loginAs(user)
			.json({ purchases: [{ id: leeks.id }] });

		const stock = await storedStock(user);
		assert.deepEqual(stock, [{ name: 'Poireaux', unit: 'piece', quantity: 3, expiresOn: null }]);
	});

	test('lists what a planned recipe misses', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const recipe = await addRecipe(user, BREAD);
		await listItems(user, [{ name: 'Eau' }]);

		const path = await householdPath(user);

		const page = await client.get(`${path}/recipes/${recipe.id}`).loginAs(user).withInertia();

		const added = await client
			.put(`${path}/recipes/${recipe.id}/plan`)
			.header('referer', `${path}/recipes/${recipe.id}`)
			.loginAs(user)
			.json({ isPlanned: true });

		page.assertInertiaPropsContains({
			pantryIngredients: [
				{ name: 'Farine', isInStock: false, isListed: false },
				{ name: 'Eau', isInStock: null, isListed: true },
			],
		});
		assertRedirectedTo(added, `${path}/recipes/${recipe.id}`);
		const items = await storedItems(user);
		assert.containsSubset(items, [{ name: 'Farine', needed_quantity: 500, needed_unit: 'g' }]);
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

		await client.put(`${path}/recipes/${recipe.id}/plan`).loginAs(user).json({ isPlanned: true });
		const items = await storedItems(user);
		assert.sameDeepMembers(
			items.map(({ name, needed_quantity, needed_unit }) => ({ name, needed_quantity, needed_unit })),
			[
				{ name: 'Farine', needed_quantity: 550, needed_unit: 'g' },
				{ name: `E${'e'.repeat(99)}`, needed_quantity: 1000, needed_unit: 'mL' },
			],
		);
	});

	test('never touches another account', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const [leeks] = await listItems(ada, [{ name: 'Poireaux' }]);
		const recipe = await addRecipe(ada, BREAD);

		const bobPath = await householdPath(bob);

		const updated = await client
			.patch(`${bobPath}/shopping/${leeks.id}`)
			.loginAs(bob)
			.json({ taken: { quantity: 1, unit: 'piece' } });

		await client.delete(`${bobPath}/shopping/${leeks.id}`).loginAs(bob);

		const stored = await client
			.post(`${bobPath}/shopping/purchases`)
			.loginAs(bob)
			.json({
				purchases: [{ id: leeks.id, amount: { quantity: 1, unit: 'g' } }],
				discarded: [leeks.id],
			});

		const copied = await client.put(`${bobPath}/recipes/${recipe.id}/plan`).loginAs(bob).json({ isPlanned: true });

		updated.assertFlashMessage('error', 'Article introuvable dans la liste de courses');
		stored.assertFlashMessage('error', 'Article introuvable dans la liste de courses');
		copied.assertFlashMessage('error', 'Recette introuvable');
		const adaItems = await storedItems(ada);
		assert.containsSubset(adaItems, [{ name: 'Poireaux', taken_quantity: null }]);
		const bobItems = await storedItems(bob);
		assert.lengthOf(bobItems, 0);
	});

	test('reads the pictures of a long receipt as one, in their order', async ({ client, assert, cleanup }) => {
		cleanup(() => restoreReceiptReader());
		const ada = await createUser('ada@example.com');
		const path = await householdPath(ada);
		const reader = fakeReceiptReader(ok(RECEIPT));
		const pictures = [1, 2, 3, 4, 5, 6].map((part) => Buffer.concat([JPEG_START, Buffer.from([part])]));
		const request = client.post(`${path}/shopping/receipts`).loginAs(ada).field('isLast', 'true');

		for (const picture of pictures) {
			request.file('receipt[]', picture, { filename: 'receipt.jpg' });
		}

		await request;

		const readings = await db.selectFrom('receipt_readings').select('id').execute();
		assert.lengthOf(readings, 1);
		assert.deepEqual(
			reader.files.map(({ data }) => data),
			pictures.map((picture) => picture.toString('base64')),
		);
	});
});
