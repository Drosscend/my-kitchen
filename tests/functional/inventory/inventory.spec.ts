import { test } from '@japa/runner';
import { sql } from 'kysely';
import { INGREDIENT_CATEGORY_VALUES } from '#inventory/domain/catalog';
import { db } from '#shared/services/db';
import { inDays } from '#tests/helpers/dates';
import { householdPath, ownHousehold } from '#tests/helpers/households';
import { assertRedirectedTo } from '#tests/helpers/http';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';

const TOMATOES = {
	name: 'Tomates cerises',
	quantity: 250,
	unit: 'g',
	category: 'vegetables',
	state: 'fresh',
	expiresOn: '',
};

const YOGURTS = {
	name: 'Yaourts',
	quantity: 4,
	unit: 'piece',
	category: 'dairy',
	state: 'fresh',
	expiresOn: '',
};

async function storedIngredients(user: User) {
	const householdId = await ownHousehold(user);

	return db
		.selectFrom('ingredients')
		.select([
			'id',
			'name',
			sql<number>`coalesce((select sum(quantity) from ingredient_batches where ingredient_id = ingredients.id), 0)`.as(
				'quantity',
			),
			'unit',
			'category',
			'state',
		])
		.where('household_id', '=', householdId.toString())
		.orderBy('name')
		.execute();
}

async function storedBatches(ingredientId: string) {
	return db
		.selectFrom('ingredient_batches')
		.select(['id', 'quantity', sql<string | null>`expires_on::text`.as('expiresOn'), 'expiry_kind'])
		.where('ingredient_id', '=', ingredientId)
		.orderBy(sql`expires_on asc nulls last`)
		.execute();
}

test.group('Inventory', (group) => {
	group.each.setup(() => resetState());

	test('adds, updates, adjusts and removes an ingredient of the account', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');

		const path = await householdPath(user);

		const added = await client.post(`${path}/inventory`).loginAs(user).form(TOMATOES);

		assertRedirectedTo(added, `${path}/inventory`);
		added.assertFlashMessage('event', { name: 'ingredient-add' });
		const [ingredient] = await storedIngredients(user);
		assert.equal(ingredient.name, 'Tomates cerises');

		await client.patch(`${path}/inventory/${ingredient.id}`).loginAs(user).form({ name: 'Tomates', state: 'frozen' });
		const [batch] = await storedBatches(ingredient.id);

		const adjusted = await client
			.post(`${path}/inventory/${ingredient.id}/batches/${batch.id}/adjust`)
			.loginAs(user)
			.form({ delta: -300 });

		const [emptied] = await storedIngredients(user);
		assert.include(emptied, { name: 'Tomates', state: 'frozen', quantity: 0 });
		adjusted.assertFlashMessage('removedBatch', {
			isFinished: false,
			ingredientId: ingredient.id,
			name: 'Tomates',
			batch: { quantity: 250, unit: 'g', container: null, size: null, expiresOn: null, expiryKind: undefined },
		});

		await client.delete(`${path}/inventory/${ingredient.id}`).loginAs(user);
		const ingredients = await storedIngredients(user);
		assert.lengthOf(ingredients, 0);
	});

	test('restocks the product already there, in the same state', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');

		const butter = {
			name: 'Beurre doux',
			quantity: 250,
			unit: 'g',
			category: 'dairy',
			state: 'fresh',
			expiresOn: inDays(7),
		};

		const path = await householdPath(user);

		for (const product of [
			butter,
			{ ...butter, name: 'beurre  Doux', quantity: 500, unit: 'g', expiresOn: inDays(14) },
			{ ...butter, state: 'frozen' },
			{ ...butter, quantity: 2, unit: 'piece', container: 'packet' },
		]) {
			await client.post(`${path}/inventory`).loginAs(user).form(product);
		}

		const page = await client.get(`${path}/inventory`).loginAs(user).withInertia();

		const stored = await storedIngredients(user);
		assert.sameDeepMembers(
			stored.map(({ name, quantity, unit, state }) => ({ name, quantity, unit, state })),
			[
				{ name: 'Beurre doux', quantity: 750, unit: 'g', state: 'fresh' },
				{ name: 'Beurre doux', quantity: 250, unit: 'g', state: 'frozen' },
				{ name: 'Beurre doux', quantity: 2, unit: 'piece', state: 'fresh' },
			],
		);
		const fresh = stored.find(({ quantity }) => quantity === 750);
		const batches = await storedBatches(fresh?.id ?? '');
		assert.deepEqual(
			batches.map(({ quantity, expiresOn }) => [quantity, expiresOn]),
			[
				[250, inDays(7)],
				[500, inDays(14)],
			],
		);
		page.assertInertiaPropsContains({ commonProducts: [{ name: 'Ail', category: 'vegetables' }] });
	});

	test('never touches another account', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const adaPath = await householdPath(ada);
		await client.post(`${adaPath}/inventory`).loginAs(ada).form(TOMATOES);
		const [ingredient] = await storedIngredients(ada);

		const bobPath = await householdPath(bob);

		const update = await client.patch(`${bobPath}/inventory/${ingredient.id}`).loginAs(bob).form({ name: 'Volées' });

		const [batch] = await storedBatches(ingredient.id);

		const adjust = await client
			.post(`${bobPath}/inventory/${ingredient.id}/batches/${batch.id}/adjust`)
			.loginAs(bob)
			.form({ delta: -100 });

		const remove = await client.delete(`${bobPath}/inventory/${ingredient.id}`).loginAs(bob);

		const page = await client.get(`${bobPath}/inventory`).loginAs(bob).withInertia();

		update.assertFlashMessage('error', 'Ingrédient introuvable');
		adjust.assertFlashMessage('error', 'Ingrédient introuvable');
		remove.assertFlashMessage('error', 'Ingrédient introuvable');
		page.assertInertiaPropsContains({ ingredients: [] });
		const adaIngredients = await storedIngredients(ada);
		assert.include(adaIngredients[0], { name: 'Tomates cerises', quantity: 250 });
	});

	test('renders the pantry with the stock rules applied', async ({ client }) => {
		const user = await createUser('ada@example.com');
		const path = await householdPath(user);
		await client.post(`${path}/inventory`).loginAs(user).form(TOMATOES);
		await client.post(`${path}/inventory`).loginAs(user).form({
			name: 'Boulettes',
			quantity: 4,
			unit: 'piece',
			category: 'meat',
			state: 'frozen',
		});

		const page = await client.get(`${path}/inventory`).loginAs(user).withInertia();

		page.assertInertiaComponent('inventory/index');
		page.assertInertiaPropsContains({
			ingredients: [
				{ name: 'Boulettes', unit: 'piece', isLowStock: false, isPerishable: false },
				{ name: 'Tomates cerises', unit: 'g', isLowStock: false, isPerishable: true },
			],
		});
	});

	test('welcomes an empty pantry until the browser closed the dialog', async ({ client }) => {
		const user = await createUser('ada@example.com');

		const path = await householdPath(user);

		const first = await client.get(`${path}/inventory`).loginAs(user).withInertia();

		const closed = await client
			.get(`${path}/inventory`)
			.loginAs(user)
			.plainCookie('pantry-welcome', 'seen')
			.withInertia();

		await client.post(`${path}/inventory`).loginAs(user).form(TOMATOES);

		const filled = await client.get(`${path}/inventory`).loginAs(user).withInertia();

		first.assertInertiaPropsContains({ showWelcome: true });
		closed.assertInertiaPropsContains({ showWelcome: false });
		filled.assertInertiaPropsContains({ showWelcome: false });
	});

	test('keeps a dry product out of the perishables with a best before date', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const path = await householdPath(user);
		await client
			.post(`${path}/inventory`)
			.loginAs(user)
			.form({
				name: 'Thon au naturel',
				quantity: 3,
				unit: 'piece',
				container: 'box',
				category: 'fish',
				state: 'dry',
				expiresOn: inDays(400),
			});
		const [ingredient] = await storedIngredients(user);

		const page = await client.get(`${path}/inventory`).loginAs(user).withInertia();

		page.assertInertiaPropsContains({
			ingredients: [
				{
					name: 'Thon au naturel',
					isPerishable: false,
					expiryStatus: 'ok',
				},
			],
		});
		const [batch] = await storedBatches(ingredient.id);
		const batches = await storedBatches(ingredient.id);
		assert.deepEqual(batches, [
			{
				id: batch.id,
				quantity: 3,
				expiresOn: inDays(400),
				expiry_kind: 'best_before',
			},
		]);
	});

	test('stores an ingredient in every category of the catalog', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');

		for (const category of INGREDIENT_CATEGORY_VALUES) {
			const path = await householdPath(user);
			await client
				.post(`${path}/inventory`)
				.loginAs(user)
				.form({ ...TOMATOES, name: category, category });
		}

		const stored = await storedIngredients(user);
		assert.sameMembers(
			stored.map(({ category }) => category),
			INGREDIENT_CATEGORY_VALUES,
		);
	});

	test('flags an ingredient under its own threshold, never without one', async ({ client }) => {
		const user = await createUser('ada@example.com');
		const path = await householdPath(user);
		await client.post(`${path}/inventory`).loginAs(user).form(TOMATOES);
		const [ingredient] = await storedIngredients(user);

		const withoutThreshold = await client.get(`${path}/inventory`).loginAs(user).withInertia();

		await client.patch(`${path}/inventory/${ingredient.id}`).loginAs(user).json({ lowStockThreshold: 300 });

		const under = await client.get(`${path}/inventory`).loginAs(user).withInertia();

		const negative = await client
			.patch(`${path}/inventory/${ingredient.id}`)
			.loginAs(user)
			.header('referer', `${path}/inventory`)
			.json({ lowStockThreshold: -1 });

		const unchanged = await client.get(`${path}/inventory`).loginAs(user).withInertia();

		withoutThreshold.assertInertiaPropsContains({
			ingredients: [{ lowStockThreshold: 0, isLowStock: false }],
		});
		under.assertInertiaPropsContains({
			ingredients: [{ lowStockThreshold: 300, isLowStock: true }],
		});
		negative.assertFlashMessage('inputErrorsBag', {
			lowStockThreshold: ['Ce champ doit valoir au moins 0'],
		});
		unchanged.assertInertiaPropsContains({ ingredients: [{ lowStockThreshold: 300 }] });
	});

	test('tracks batches with their own expiry date and consumes the earliest first', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const path = await householdPath(user);
		await client
			.post(`${path}/inventory`)
			.loginAs(user)
			.form({ ...YOGURTS, expiresOn: inDays(1) });
		const [ingredient] = await storedIngredients(user);
		await client
			.post(`${path}/inventory/${ingredient.id}/batches`)
			.loginAs(user)
			.form({ quantity: 4, expiresOn: inDays(10) });

		const page = await client.get(`${path}/inventory`).loginAs(user).withInertia();

		page.assertInertiaPropsContains({
			ingredients: [{ name: 'Yaourts', quantity: 8, expiryStatus: 'soon', expiresOn: inDays(1), daysLeft: 1 }],
		});

		await client.patch(`${path}/inventory/${ingredient.id}`).loginAs(user).form({ quantity: 3 });
		const [batch] = await storedBatches(ingredient.id);
		const batches = await storedBatches(ingredient.id);
		assert.deepEqual(batches, [{ id: batch.id, quantity: 3, expiresOn: inDays(10), expiry_kind: 'use_by' }]);

		await client
			.patch(`${path}/inventory/${ingredient.id}/batches/${batch.id}`)
			.loginAs(user)
			.form({ expiresOn: '', quantity: 2 });
		const editedBatches = await storedBatches(ingredient.id);
		assert.deepEqual(editedBatches, [{ id: batch.id, quantity: 2, expiresOn: null, expiry_kind: null }]);

		await client.delete(`${path}/inventory/${ingredient.id}/batches/${batch.id}`).loginAs(user);
		const ingredients = await storedIngredients(user);
		assert.include(ingredients[0], { name: 'Yaourts', quantity: 0 });
	});

	test('puts a finished batch back as it was', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const path = await householdPath(user);
		await client.post(`${path}/inventory`).loginAs(user).form(YOGURTS);
		const [ingredient] = await storedIngredients(user);
		const batches = `${path}/inventory/${ingredient.id}/batches`;

		const jars = {
			quantity: 840,
			unit: 'g',
			container: 'jar',
			size: 420,
			expiresOn: inDays(1),
			expiryKind: 'best_before',
		};

		const [loose] = await storedBatches(ingredient.id);
		await client.delete(`${batches}/${loose.id}`).loginAs(user);
		await client.post(batches).loginAs(user).json(jars);
		const [batch] = await storedBatches(ingredient.id);

		const finished = await client.delete(`${batches}/${batch.id}`).loginAs(user).json({ isFinished: true });
		const left = await storedBatches(ingredient.id);
		await client.post(batches).loginAs(user).json(jars);
		const restored = await storedBatches(ingredient.id);

		finished.assertFlashMessage('removedBatch', {
			isFinished: true,
			ingredientId: ingredient.id,
			name: 'Yaourts',
			batch: jars,
		});
		assert.isEmpty(left);
		assert.deepEqual(restored, [{ ...batch, id: restored[0].id }]);
	});

	test('refuses invalid dates and batches of another account', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const adaPath = await householdPath(ada);
		await client.post(`${adaPath}/inventory`).loginAs(ada).form(YOGURTS);
		const [ingredient] = await storedIngredients(ada);
		const [batch] = await storedBatches(ingredient.id);

		const invalid = await client
			.post(`${adaPath}/inventory/${ingredient.id}/batches`)
			.loginAs(ada)
			.form({ quantity: 1, expiresOn: '2026-02-30' });

		const bobPath = await householdPath(bob);

		const stolen = await client
			.patch(`${bobPath}/inventory/${ingredient.id}/batches/${batch.id}`)
			.loginAs(bob)
			.form({ quantity: 1 });

		const missing = await client.delete(`${adaPath}/inventory/${ingredient.id}/batches/nope`).loginAs(ada);

		invalid.assertFlashMessage('inputErrorsBag', { expiresOn: ['La date de péremption n’est pas valide'] });
		stolen.assertFlashMessage('error', 'Ingrédient introuvable');
		missing.assertFlashMessage('error', 'Lot introuvable');
		const batches = await storedBatches(ingredient.id);
		assert.deepEqual(batches, [{ id: batch.id, quantity: 4, expiresOn: null, expiry_kind: null }]);
	});

	test('renders the pantry as Markdown for an assistant', async ({ client, assert }) => {
		const user = await createUser('ada@example.com');
		const path = await householdPath(user);
		await client.post(`${path}/inventory`).loginAs(user).form(TOMATOES);

		const markdown = await client.get(`${path}/inventory/markdown`).loginAs(user);

		markdown.assertStatus(200);
		assert.include(markdown.body().markdown, 'Tomates cerises');
	});
});
