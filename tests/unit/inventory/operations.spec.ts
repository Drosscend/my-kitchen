import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { errors } from '@vinejs/vine';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { AddIngredientBatch } from '#inventory/actions/add_ingredient_batch';
import { AddIngredients } from '#inventory/actions/add_ingredients';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import { AdjustIngredientBatch } from '#inventory/actions/adjust_ingredient_batch';
import { ConsumeIngredients } from '#inventory/actions/consume_ingredients';
import { MoveShoppingItem } from '#inventory/actions/move_shopping_item';
import { RemoveIngredient } from '#inventory/actions/remove_ingredient';
import { RemoveIngredientBatch } from '#inventory/actions/remove_ingredient_batch';
import { RemoveShoppingItems } from '#inventory/actions/remove_shopping_items';
import { RestoreIngredientBatch } from '#inventory/actions/restore_ingredient_batch';
import { RestoreShoppingItem } from '#inventory/actions/restore_shopping_item';
import { StorePurchases } from '#inventory/actions/store_purchases';
import { UpdateExpiryWarnings } from '#inventory/actions/update_expiry_warnings';
import { UpdateIngredient } from '#inventory/actions/update_ingredient';
import { UpdateIngredientBatch } from '#inventory/actions/update_ingredient_batch';
import { UpdateInventorySettings } from '#inventory/actions/update_inventory_settings';
import { UpdateNeeds } from '#inventory/actions/update_needs';
import { UpdateShoppingItem } from '#inventory/actions/update_shopping_item';
import { ExpiryWarningsQuery } from '#inventory/queries/expiry_warnings_query';
import { FiledProductQuery } from '#inventory/queries/filed_product_query';
import { InventoryQuery } from '#inventory/queries/inventory_query';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import { db } from '#shared/services/db';
import { inDays } from '#tests/helpers/dates';
import { joinHousehold, ownHousehold } from '#tests/helpers/households';
import { overlap } from '#tests/helpers/overlap';
import { valueOf } from '#tests/helpers/results';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';
import type { Aisle } from '#inventory/domain/aisle';

async function sharedKitchen() {
	const ada = await createUser('ada@example.com');
	const bob = await createUser('bob@example.com');
	await joinHousehold(bob, ada);
	const household = await ownHousehold(ada);
	const householdId = household.toString();
	const addIngredient = await app.container.make(AddIngredient);
	const addBatch = await app.container.make(AddIngredientBatch);
	const addShoppingItems = await app.container.make(AddShoppingItems);

	const yogurts = await addIngredient.execute(ada, {
		householdId,
		name: 'Yaourts',
		quantity: 4,
		unit: 'piece',
		category: 'dairy',
		expiresOn: inDays(3),
	});

	const { id } = valueOf(yogurts);
	await addBatch.execute(ada, { householdId, id, quantity: 4, expiresOn: inDays(10) });
	const listed = await addShoppingItems.execute(ada, { householdId, items: [{ name: 'Lait' }] });

	return { ada, bob, household, householdId, id, itemId: valueOf(listed).added[0].id };
}

async function storedKitchens() {
	return {
		ingredients: await db.selectFrom('ingredients').selectAll().orderBy('id').execute(),
		batches: await db.selectFrom('ingredient_batches').selectAll().orderBy('id').execute(),
		shoppingItems: await db.selectFrom('shopping_items').selectAll().orderBy('id').execute(),
		shoppingPlaces: await db.selectFrom('shopping_places').selectAll().execute(),
		expiryWarnings: await db.selectFrom('expiry_warnings').selectAll().execute(),
	};
}

async function storedBatches() {
	return db.selectFrom('ingredient_batches').select(['id', 'quantity']).orderBy('expires_on').execute();
}

async function listedYogurts(id: string) {
	return db.selectFrom('shopping_items').select(['quantity', 'asked_by']).where('ingredient_id', '=', id).execute();
}

async function storedQuantities() {
	const batches = await storedBatches();

	return batches.map(({ quantity }) => quantity);
}

test.group('Inventory operations', (group) => {
	group.each.setup(() => resetState());

	test('answers a stranger as if the household did not exist, and changes nothing', async ({ assert }) => {
		const { household, householdId, id, itemId } = await sharedKitchen();
		const eve = await createUser('eve@example.com');
		const before = await storedKitchens();
		const [batch] = before.batches;

		const addIngredient = await app.container.make(AddIngredient);
		const addBatch = await app.container.make(AddIngredientBatch);
		const addIngredients = await app.container.make(AddIngredients);
		const adjust = await app.container.make(AdjustIngredientBatch);
		const consume = await app.container.make(ConsumeIngredients);
		const remove = await app.container.make(RemoveIngredient);
		const removeBatch = await app.container.make(RemoveIngredientBatch);
		const update = await app.container.make(UpdateIngredient);
		const updateBatch = await app.container.make(UpdateIngredientBatch);
		const addItems = await app.container.make(AddShoppingItems);
		const removeItems = await app.container.make(RemoveShoppingItems);
		const restoreBatch = await app.container.make(RestoreIngredientBatch);
		const restoreItem = await app.container.make(RestoreShoppingItem);
		const updateItem = await app.container.make(UpdateShoppingItem);
		const moveItem = await app.container.make(MoveShoppingItem);
		const store = await app.container.make(StorePurchases);
		const updateWarnings = await app.container.make(UpdateExpiryWarnings);

		const flour = {
			householdId,
			name: 'Farine',
			quantity: 1000,
			unit: 'g',
			category: 'starches',
			state: 'dry',
		} as const;

		const refusals = [
			await addIngredient.execute(eve, flour),
			await addIngredients.execute(eve, { householdId, ingredients: [flour] }),
			await addBatch.execute(eve, { householdId, id, quantity: 1, expiresOn: null }),
			await adjust.execute(eve, { householdId, id, batchId: batch.id, delta: -1 }),
			await adjust.execute(eve, { householdId, id: 'unknown', batchId: batch.id, delta: -1 }),
			await consume.execute(eve, { householdId, items: [{ id, quantity: 1 }] }),
			await remove.execute(eve, { householdId, id }),
			await removeBatch.execute(eve, { householdId, id, batchId: batch.id }),
			await restoreBatch.execute(eve, {
				householdId,
				id,
				quantity: 1,
				unit: 'piece',
				container: null,
				size: null,
				expiresOn: null,
				reason: 'undo',
				listedId: itemId,
			}),
			await update.execute(eve, { householdId, id, name: 'Volés' }),
			await updateBatch.execute(eve, { householdId, id, batchId: batch.id, quantity: 1 }),
			await addItems.execute(eve, { householdId, items: [{ name: 'Riz' }] }),
			await removeItems.execute(eve, { householdId, ids: [itemId] }),
			await restoreItem.execute(eve, {
				...flour,
				ingredientId: null,
				wanted: null,
				taken: null,
				askedBy: 'member',
				isAnswered: false,
				createdAt: new Date().toISOString(),
			}),
			await updateItem.execute(eve, { householdId, id: itemId, taken: null }),
			await moveItem.execute(eve, { householdId, id: itemId, aisle: 'chilled', previousId: null }),
			await store.execute(eve, { householdId, purchases: [{ id: itemId, expiresOn: null }] }),
			await addIngredient.execute(eve, { ...flour, householdId: 'unknown' }),
		];

		for (const refusal of refusals) {
			assert.deepEqual(refusal, { ok: false, error: { type: 'household_not_found' } });
		}

		const settings = await updateWarnings.execute(eve, { householdId, warnings: [] });
		assert.deepEqual(settings, { ok: false, error: { type: 'not_creator' } });

		const inventory = await app.container.make(InventoryQuery);
		const shoppingList = await app.container.make(ShoppingListQuery);
		const pantryProducts = await app.container.make(PantryProductsQuery);
		const expiryWarnings = await app.container.make(ExpiryWarningsQuery);

		const reads = [
			await inventory.execute(eve, { householdId }),
			await shoppingList.execute(eve, household),
			await pantryProducts.execute(eve, household),
			await expiryWarnings.execute(eve, household),
		];

		assert.deepEqual(reads, [null, null, null, null]);
		const after = await storedKitchens();
		assert.deepEqual(after, before);
	});

	test('keeps the items listed at the same instant in one order', async ({ assert }) => {
		const { ada, household, householdId } = await sharedKitchen();
		const shoppingList = await app.container.make(ShoppingListQuery);
		const bread = { household_id: householdId, quantity: 1, unit: 'piece', category: 'bakery', state: 'fresh' };

		await db
			.insertInto('shopping_items')
			.values(['c', 'a', 'b'].map((id) => ({ ...bread, id, name: id, created_at: '2026-03-10T08:00:00Z' })))
			.execute();

		const items = await shoppingList.execute(ada, household);
		const loaves = items?.filter(({ category }) => category === 'bakery').map(({ id }) => id);
		assert.deepEqual(loaves, ['a', 'b', 'c']);
	});

	test('groups the items of an aisle by category', async ({ assert }) => {
		const { ada, household, householdId } = await sharedKitchen();
		const addItems = await app.container.make(AddShoppingItems);
		const shoppingList = await app.container.make(ShoppingListQuery);

		await addItems.execute(ada, {
			householdId,
			items: [
				{ name: 'Steaks', category: 'meat' },
				{ name: 'Beurre', category: 'dairy' },
				{ name: 'Lardons', category: 'meat' },
				{ name: 'Tomates', category: 'vegetables' },
			],
		});

		const items = await shoppingList.execute(ada, household);
		assert.deepEqual(
			items?.map(({ name }) => name),
			['Tomates', 'Steaks', 'Lardons', 'Lait', 'Beurre'],
		);
	});

	test('keeps the place of a product from one shop to the next, for every member', async ({ assert }) => {
		const { ada, bob, household, householdId, itemId: milkId } = await sharedKitchen();
		const addItems = await app.container.make(AddShoppingItems);
		const moveItem = await app.container.make(MoveShoppingItem);
		const removeItems = await app.container.make(RemoveShoppingItems);
		const shoppingList = await app.container.make(ShoppingListQuery);

		const listedNames = async (reader: User) => {
			const items = await shoppingList.execute(reader, household);

			return items?.map(({ name }) => name);
		};

		const added = await addItems.execute(ada, {
			householdId,
			items: [
				{ name: 'Steaks', category: 'meat' },
				{ name: 'Beurre', category: 'dairy' },
				{ name: 'Tomates', category: 'vegetables' },
			],
		});

		const [steaks, butter, tomatoes] = valueOf(added).added;
		await moveItem.execute(ada, { householdId, id: steaks.id, aisle: 'chilled', previousId: milkId });
		const afterMilk = await listedNames(bob);
		assert.deepEqual(afterMilk, ['Tomates', 'Lait', 'Steaks', 'Beurre']);

		await moveItem.execute(bob, { householdId, id: butter.id, aisle: 'chilled', previousId: null });
		const butterFirst = await listedNames(ada);
		assert.deepEqual(butterFirst, ['Tomates', 'Beurre', 'Lait', 'Steaks']);

		await removeItems.execute(ada, { householdId, ids: [milkId, steaks.id, butter.id] });

		await addItems.execute(ada, {
			householdId,
			items: [
				{ name: 'Merguez', category: 'meat' },
				{ name: 'steak', category: 'meat' },
				{ name: 'Lait', category: 'dairy' },
			],
		});

		const nextShop = await listedNames(ada);
		assert.deepEqual(nextShop, ['Tomates', 'Lait', 'Steak', 'Merguez']);

		const items = await shoppingList.execute(ada, household);
		const chilled = items?.find(({ aisle }) => aisle === 'chilled');

		for (const previousId of [steaks.id, chilled?.id ?? '']) {
			const refused = await moveItem.execute(ada, { householdId, id: tomatoes.id, aisle: 'produce', previousId });
			assert.deepEqual(refused, { ok: false, error: { type: 'shopping_item_not_found' } });
		}
	});

	test('keeps the place of a product renamed, from the list or from the pantry', async ({ assert }) => {
		const { ada, household, householdId, id, itemId: milkId } = await sharedKitchen();
		const addItems = await app.container.make(AddShoppingItems);
		const moveItem = await app.container.make(MoveShoppingItem);
		const updateItem = await app.container.make(UpdateShoppingItem);
		const updateIngredient = await app.container.make(UpdateIngredient);
		const shoppingList = await app.container.make(ShoppingListQuery);
		const names = ['Yaourts', 'Beurre', 'Crème', 'Tomates'];
		const added = await addItems.execute(ada, { householdId, items: names.map((name) => ({ name })) });
		const [yogurts, , cream] = valueOf(added).added;
		await moveItem.execute(ada, { householdId, id: yogurts.id, aisle: 'chilled', previousId: null });
		await moveItem.execute(ada, { householdId, id: cream.id, aisle: 'chilled', previousId: yogurts.id });

		const listed = async () => {
			const items = await shoppingList.execute(ada, household);

			return items?.map(({ name }) => name);
		};

		const moved = await listed();
		await updateItem.execute(ada, { householdId, id: cream.id, name: 'Mascarpone' });
		await updateIngredient.execute(ada, { householdId, id, name: 'Skyr' });
		const renamed = await listed();
		await updateItem.execute(ada, { householdId, id: milkId, name: 'Carottes' });
		const elsewhere = await listed();
		const addition = await addItems.execute(ada, { householdId, items: [{ name: 'Mozzarella' }] });
		const [late] = valueOf(addition).added;
		await updateItem.execute(ada, { householdId, id: late.id, name: 'Crème' });
		const unplaced = await listed();

		assert.deepEqual(moved, ['Tomates', 'Yaourts', 'Crème', 'Lait', 'Beurre']);
		assert.deepEqual(renamed, ['Tomates', 'Skyr', 'Mascarpone', 'Lait', 'Beurre']);
		assert.deepEqual(elsewhere, ['Tomates', 'Carottes', 'Skyr', 'Mascarpone', 'Beurre']);
		assert.deepEqual(unplaced, ['Tomates', 'Carottes', 'Skyr', 'Mascarpone', 'Beurre', 'Crème']);
	});

	test('keeps a product in the aisle it was moved to, and gives an unknown one the category found there', async ({
		assert,
	}) => {
		const { ada, household, householdId } = await sharedKitchen();
		const addItems = await app.container.make(AddShoppingItems);
		const moveItem = await app.container.make(MoveShoppingItem);
		const removeItems = await app.container.make(RemoveShoppingItems);
		const shoppingList = await app.container.make(ShoppingListQuery);

		const names = ['Tomates', 'Pâtes', 'Machin', 'Truc', 'Éponges', 'Steaks', 'Bidule'];

		async function addAll() {
			const result = await addItems.execute(ada, { householdId, items: names.map((name) => ({ name })) });

			return new Map(valueOf(result).added.map((item) => [item.name, item.id]));
		}

		const ids = await addAll();

		const move = (name: string, aisle: Aisle, previous?: string) =>
			moveItem.execute(ada, {
				householdId,
				id: ids.get(name) ?? '',
				aisle,
				previousId: previous ? (ids.get(previous) ?? '') : null,
			});

		await move('Steaks', 'grocery');
		await move('Bidule', 'grocery', 'Steaks');
		await move('Machin', 'produce', 'Tomates');
		await move('Truc', 'frozen');
		await move('Éponges', 'grocery', 'Pâtes');

		const listed = async () => {
			const items = await shoppingList.execute(ada, household);

			return items?.map(({ name, category, aisle }) => [name, category, aisle]);
		};

		const expected = [
			['Tomates', 'vegetables', 'produce'],
			['Machin', 'vegetables', 'produce'],
			['Lait', 'dairy', 'chilled'],
			['Steaks', 'meat', 'grocery'],
			['Bidule', 'starches', 'grocery'],
			['Pâtes', 'starches', 'grocery'],
			['Éponges', 'household', 'grocery'],
			['Truc', 'other', 'frozen'],
		];

		const moved = await listed();
		assert.deepEqual(moved, expected);

		await removeItems.execute(ada, { householdId, ids: [...ids.values()] });
		await addAll();
		const nextShop = await listed();
		assert.deepEqual(nextShop, expected);
	});

	test('files a name where the household put it last, for its members only', async ({ assert }) => {
		const { ada, bob, household, householdId } = await sharedKitchen();
		const eve = await createUser('eve@example.com');
		const addItems = await app.container.make(AddShoppingItems);
		const shoppingList = await app.container.make(ShoppingListQuery);
		const moveItem = await app.container.make(MoveShoppingItem);
		const filedProduct = await app.container.make(FiledProductQuery);

		const added = await addItems.execute(ada, {
			householdId,
			items: [{ name: 'Farine', category: 'starches' }, { name: 'Pâtes' }],
		});

		const [flour] = valueOf(added).added;
		await moveItem.execute(ada, { householdId, id: flour.id, aisle: 'grocery', previousId: null });
		await shoppingList.execute(ada, household);

		const known = await filedProduct.execute(bob, household, { name: 'farine' });
		const guess = await filedProduct.execute(bob, household, { name: 'Gratin de blettes' });
		const unknown = await filedProduct.execute(bob, household, { name: 'Bidule' });
		const refused = await filedProduct.execute(eve, household, { name: 'farine' });

		assert.containsSubset(known, { category: 'starches', isGuess: false });
		assert.containsSubset(guess, { category: 'meals', isGuess: true });
		assert.isNull(unknown);
		assert.isNull(refused);
	});

	test('applies one rule to a name and a quantity, whichever door they come through', async ({ assert }) => {
		const { ada, householdId, id } = await sharedKitchen();
		const addIngredient = await app.container.make(AddIngredient);
		const update = await app.container.make(UpdateIngredient);
		const addItems = await app.container.make(AddShoppingItems);
		const flour = { householdId, name: 'Farine', quantity: 1000, unit: 'g', category: 'starches' } as const;

		const invalid = [
			() => addIngredient.execute(ada, { ...flour, quantity: 0 }),
			() => addIngredient.execute(ada, { ...flour, name: '   ' }),
			() => addIngredient.execute(ada, { ...flour, name: 'a'.repeat(101) }),
			() => addIngredient.execute(ada, { ...flour, lowStockThreshold: -1 }),
			() => update.execute(ada, { householdId, id, quantity: -1 }),
			() => addItems.execute(ada, { householdId, items: [{ name: 'a'.repeat(101) }] }),
			() => addItems.execute(ada, { householdId, items: [{ name: 'Riz', amount: { quantity: 0, unit: 'g' } }] }),
		];

		for (const call of invalid) {
			await assert.rejects(call, errors.E_VALIDATION_ERROR);
		}
	});

	test('asks a fresh product for its date, or that it has none', async ({ assert }) => {
		const { ada, householdId, id } = await sharedKitchen();
		const addIngredient = await app.container.make(AddIngredient);
		const addBatch = await app.container.make(AddIngredientBatch);
		const leeks = { householdId, name: 'Poireaux', quantity: 3, unit: 'piece', category: 'vegetables' } as const;

		const undated = await addIngredient.execute(ada, leeks);
		const undatedBatch = await addBatch.execute(ada, { householdId, id, quantity: 1 });
		const impossible = await addIngredient.execute(ada, { ...leeks, expiresOn: '2026-02-30' });
		const dateless = await addIngredient.execute(ada, { ...leeks, expiresOn: null });
		const frozen = await addIngredient.execute(ada, { ...leeks, state: 'frozen' });

		assert.deepEqual(undated, { ok: false, error: { type: 'missing_expiry_date', name: 'Poireaux' } });
		assert.deepEqual(undatedBatch, { ok: false, error: { type: 'missing_expiry_date', name: 'Yaourts' } });
		assert.deepEqual(impossible, { ok: false, error: { type: 'invalid_expiry_date' } });
		assert.isNull(valueOf(dateless).batches[0].expiry);
		assert.isTrue(frozen.ok);
	});

	test('asks a household product for no date, and never warns about it', async ({ assert }) => {
		const { ada, household, householdId } = await sharedKitchen();
		const addIngredient = await app.container.make(AddIngredient);
		const addIngredients = await app.container.make(AddIngredients);
		const inventory = await app.container.make(InventoryQuery);
		const warnings = await app.container.make(ExpiryWarningsQuery);
		const sponges = { name: 'Éponges', quantity: 1, unit: 'piece', category: 'household', state: 'fresh' } as const;

		const added = await addIngredient.execute(ada, { householdId, ...sponges });

		const again = await addIngredients.execute(ada, {
			householdId,
			ingredients: [{ ...sponges, expiresOn: inDays(-1) }],
		});

		const pantry = await inventory.execute(ada, { householdId });
		const settings = await warnings.execute(ada, household);

		assert.equal(valueOf(added).state, 'dry');
		assert.equal(valueOf(again)[0].id, valueOf(added).id);
		assert.containsSubset(
			pantry?.find(({ name }) => name === 'Éponges'),
			{ category: 'household', state: 'dry', quantity: 2, expiresOn: null, expiryStatus: 'none', isPerishable: false },
		);
		assert.notInclude(
			settings?.map(({ category }) => category),
			'household',
		);
	});

	test('hides the dates of a product filed with the household products, until it leaves them', async ({ assert }) => {
		const { ada, householdId, id } = await sharedKitchen();
		const updateIngredient = await app.container.make(UpdateIngredient);
		const inventory = await app.container.make(InventoryQuery);

		const datesAs = async (category: 'household' | 'dairy') => {
			await updateIngredient.execute(ada, { householdId, id, category });
			const [yogurts] = (await inventory.execute(ada, { householdId })) ?? [];

			return yogurts.batches.map(({ expiresOn }) => expiresOn);
		};

		const hidden = await datesAs('household');
		const shown = await datesAs('dairy');

		assert.deepEqual(hidden, [null, null]);
		assert.deepEqual(shown, [inDays(3), inDays(10)]);
	});

	test('files what is bought under its name, a household product apart from an unknown one', async ({ assert }) => {
		const { ada, household, householdId } = await sharedKitchen();
		const addItems = await app.container.make(AddShoppingItems);
		const shoppingList = await app.container.make(ShoppingListQuery);
		const storePurchases = await app.container.make(StorePurchases);
		const pantryProducts = await app.container.make(PantryProductsQuery);
		const names = ['Papier toilette', 'Bidule', 'Toothpaste'];

		const added = await addItems.execute(ada, { householdId, items: names.map((name) => ({ name })) });
		const listed = await shoppingList.execute(ada, household);

		await storePurchases.execute(ada, {
			householdId,
			purchases: valueOf(added).added.map(({ id }) => ({ id, amount: { quantity: 1, unit: 'piece' } })),
		});

		const products = await pantryProducts.execute(ada, household);

		assert.sameDeepMembers(
			(listed ?? [])
				.filter(({ name }) => names.includes(name))
				.map(({ name, aisle, isHousehold }) => [name, aisle, isHousehold]),
			[
				['Papier toilette', 'household', true],
				['Toothpaste', 'household', true],
				['Bidule', 'other', false],
			],
		);
		assert.containsSubset(products, [
			{ name: 'Papier toilette', category: 'household' },
			{ name: 'Toothpaste', category: 'household' },
			{ name: 'Bidule', category: 'other' },
		]);
	});

	test('adds a whole list, a product given twice in one line of the pantry', async ({ assert }) => {
		const { ada, householdId, id } = await sharedKitchen();
		const addIngredients = await app.container.make(AddIngredients);
		const flour = { name: 'Farine', quantity: 1000, unit: 'g', category: 'starches' } as const;
		const yogurts = { name: 'yaourt', quantity: 2, unit: 'piece', category: 'dairy', expiresOn: null } as const;

		const added = await addIngredients.execute(ada, {
			householdId,
			ingredients: [flour, yogurts, { ...flour, quantity: 500, unit: 'g' }],
		});

		assert.deepEqual(
			valueOf(added).map(({ name, quantity }) => ({ name, quantity })),
			[
				{ name: 'Farine', quantity: 1500 },
				{ name: 'Yaourts', quantity: 10 },
			],
		);
		assert.equal(valueOf(added)[1].id, id);
	});

	test('adds nothing of a list with a refused product, and names them all', async ({ assert }) => {
		const { ada, householdId } = await sharedKitchen();
		const addIngredients = await app.container.make(AddIngredients);
		const flour = { name: 'Farine', quantity: 1000, unit: 'g', category: 'starches' } as const;
		const leeks = { name: 'Poireaux', quantity: 3, unit: 'piece', category: 'vegetables' } as const;
		const before = await storedKitchens();

		const undated = await addIngredients.execute(ada, {
			householdId,
			ingredients: [flour, leeks, { ...leeks, name: 'Carottes' }],
		});

		const impossible = await addIngredients.execute(ada, {
			householdId,
			ingredients: [flour, { ...leeks, expiresOn: '2026-02-30' }],
		});

		await assert.rejects(
			() => addIngredients.execute(ada, { householdId, ingredients: [flour, { ...flour, quantity: 0 }] }),
			errors.E_VALIDATION_ERROR,
		);

		const after = await storedKitchens();
		assert.deepEqual(undated, { ok: false, error: { type: 'missing_expiry_date', name: 'Poireaux, Carottes' } });
		assert.deepEqual(impossible, { ok: false, error: { type: 'invalid_expiry_date', name: 'Poireaux' } });
		assert.deepEqual(after, before);
	});

	test('sets the threshold given with a product already there', async ({ assert }) => {
		const { ada, householdId } = await sharedKitchen();
		const addIngredient = await app.container.make(AddIngredient);
		const flour = { householdId, name: 'Farine', quantity: 1000, unit: 'g', category: 'starches' } as const;
		await addIngredient.execute(ada, { ...flour, lowStockThreshold: 500 });

		const kept = await addIngredient.execute(ada, flour);
		const set = await addIngredient.execute(ada, { ...flour, quantity: 100, unit: 'g', lowStockThreshold: 800 });

		assert.equal(valueOf(kept).lowStockThreshold, 500);
		assert.equal(valueOf(set).lowStockThreshold, 800);
	});

	test('refuses two delays for one category', async ({ assert }) => {
		const { ada, householdId } = await sharedKitchen();
		const updateWarnings = await app.container.make(UpdateExpiryWarnings);
		const dairy = { category: 'dairy', perishable: 5, shelfStable: null } as const;

		await assert.rejects(
			() => updateWarnings.execute(ada, { householdId, warnings: [dairy, { ...dairy, perishable: 7 }] }),
			errors.E_VALIDATION_ERROR,
		);
	});

	test('keeps both changes when two members change the same stock at once', async ({ assert }) => {
		const { ada, bob, householdId, id } = await sharedKitchen();
		const adjust = await app.container.make(AdjustIngredientBatch);
		const addBatch = await app.container.make(AddIngredientBatch);
		const consume = await app.container.make(ConsumeIngredients);
		const update = await app.container.make(UpdateIngredient);
		const [soonest, latest] = await storedBatches();

		await overlap(
			() => adjust.execute(ada, { householdId, id, batchId: soonest.id, delta: -1 }),
			() => adjust.execute(bob, { householdId, id, batchId: soonest.id, delta: -1 }),
		);
		const adjusted = await storedQuantities();

		await overlap(
			() => addBatch.execute(ada, { householdId, id, quantity: 6, expiresOn: inDays(20) }),
			() => consume.execute(bob, { householdId, items: [{ id, quantity: 1 }] }),
		);
		const restocked = await storedQuantities();

		await overlap(
			() => adjust.execute(ada, { householdId, id, batchId: latest.id, delta: -1 }),
			() => update.execute(bob, { householdId, id, name: 'Yaourts nature' }),
		);
		const renamed = await storedQuantities();

		assert.deepEqual(adjusted, [2, 4]);
		assert.deepEqual(restocked, [1, 4, 6]);
		assert.deepEqual(renamed, [1, 3, 6]);
	});

	test('stores the same purchases once when two members put them away together', async ({ assert }) => {
		const { ada, bob, householdId, itemId } = await sharedKitchen();
		const store = await app.container.make(StorePurchases);
		const purchases = [{ id: itemId, amount: { quantity: 2000, unit: 'mL' }, expiresOn: null } as const];

		const second = await overlap(
			() => store.execute(ada, { householdId, purchases }),
			() => store.execute(bob, { householdId, purchases }),
		);

		assert.deepEqual(second, { ok: false, error: { type: 'shopping_item_not_found' } });

		const milk = await db
			.selectFrom('ingredient_batches')
			.innerJoin('ingredients', 'ingredients.id', 'ingredient_batches.ingredient_id')
			.select('ingredient_batches.quantity')
			.where('ingredients.name', '=', 'Lait')
			.execute();

		assert.deepEqual(milk, [{ quantity: 2000 }]);

		await assert.rejects(
			() => store.execute(ada, { householdId, purchases: [...purchases, ...purchases] }),
			errors.E_VALIDATION_ERROR,
		);
	});

	test('adds up a product asked for twice at once', async ({ assert }) => {
		const { ada, householdId } = await sharedKitchen();
		const addItems = await app.container.make(AddShoppingItems);

		const result = await addItems.execute(ada, {
			householdId,
			items: [
				{ name: 'Farine', amount: { quantity: 500, unit: 'g' } },
				{ name: 'Beurre' },
				{ name: 'farines', amount: { quantity: 200, unit: 'g' } },
				{ name: 'lait', amount: { quantity: 9000, unit: 'mL' } },
			],
		});

		const { added, alreadyListed } = valueOf(result);

		assert.deepEqual(
			added.map((item) => [item.name, item.askedAmount?.quantity]),
			[
				['Farine', 700],
				['Beurre', undefined],
			],
		);
		assert.deepEqual(
			alreadyListed.map((item) => [item.name, item.askedAmount?.quantity]),
			[['Lait', 9000]],
		);
	});

	test('renames an item as if it were added under its new name', async ({ assert }) => {
		const { ada, household, householdId, id } = await sharedKitchen();
		const addItems = await app.container.make(AddShoppingItems);
		const updateItem = await app.container.make(UpdateShoppingItem);
		const shoppingList = await app.container.make(ShoppingListQuery);
		const two = { quantity: 2, unit: 'piece' } as const;

		const added = await addItems.execute(ada, {
			householdId,
			items: ['Bure', 'Machin', 'Yaour', 'Éponje'].map((name) => ({ name, amount: two })),
		});

		const [butter, thing, yogurt, sponge] = valueOf(added).added;

		const rename = (item: { id: string }, name: string, category?: 'condiments') =>
			updateItem.execute(ada, { householdId, id: item.id, name, category });

		await rename(butter, 'beurre');
		await rename(thing, 'Truc', 'condiments');
		await rename(thing, 'Bidule');
		await rename(sponge, 'Éponges');
		const linked = await rename(yogurt, 'yaourt');
		const again = await rename(yogurt, 'Skyr');
		const listed = await shoppingList.execute(ada, household);

		assert.containsSubset(valueOf(linked), { id: yogurt.id, ingredientId: id, name: 'Yaourts', category: 'dairy' });
		assert.deepEqual(again, { ok: false, error: { type: 'name_from_pantry' } });
		assert.sameDeepMembers(
			(listed ?? [])
				.filter(({ name }) => name !== 'Lait')
				.map(({ name, category, wanted }) => [name, category, wanted?.quantity]),
			[
				['Beurre', 'dairy', 2],
				['Bidule', 'condiments', 2],
				['Yaourts', 'dairy', 2],
				['Éponges', 'household', 2],
			],
		);
	});

	test('makes one line of a product and of the item written by hand under its name', async ({ assert }) => {
		const { ada, household, householdId, id } = await sharedKitchen();
		const addItems = await app.container.make(AddShoppingItems);
		const addIngredient = await app.container.make(AddIngredient);
		const updateIngredient = await app.container.make(UpdateIngredient);
		const shoppingList = await app.container.make(ShoppingListQuery);

		const items = [
			{ name: 'Riz', amount: { quantity: 1500, unit: 'g', container: 'packet', size: 500 } },
			{ name: 'Yaourts' },
			{ name: 'Skyr', amount: { quantity: 3, unit: 'piece' } },
		] as const;

		await addItems.execute(ada, { householdId, items: [...items] });

		const rice = await addIngredient.execute(ada, {
			householdId,
			name: 'riz',
			quantity: 500,
			unit: 'g',
			container: 'packet',
			size: 500,
			category: 'starches',
		});

		await updateIngredient.execute(ada, { householdId, id, name: 'Skyr' });
		const listed = await shoppingList.execute(ada, household);

		assert.sameDeepMembers(
			(listed ?? []).map(({ name, ingredientId, wanted }) => [name, ingredientId, wanted?.quantity ?? null]),
			[
				['Lait', null, 1000],
				['riz', valueOf(rice).id, 1000],
				['Skyr', id, 3],
			],
		);
	});

	test('keeps one item when another takes its name', async ({ assert }) => {
		const { ada, household, householdId } = await sharedKitchen();
		const addItems = await app.container.make(AddShoppingItems);
		const updateItem = await app.container.make(UpdateShoppingItem);
		const shoppingList = await app.container.make(ShoppingListQuery);

		const added = await addItems.execute(ada, {
			householdId,
			items: [{ name: 'Beurre' }, { name: 'Bure', amount: { quantity: 3, unit: 'piece' } }],
		});

		const [butter, typo] = valueOf(added).added;
		await updateItem.execute(ada, { householdId, id: butter.id, taken: { quantity: 1, unit: 'piece' } });

		const renamed = await updateItem.execute(ada, { householdId, id: typo.id, name: 'beurres' });
		const listed = await shoppingList.execute(ada, household);

		assert.equal(valueOf(renamed).id, butter.id);
		assert.deepEqual(
			(listed ?? [])
				.filter(({ name }) => name !== 'Lait')
				.map(({ name, wanted, taken }) => [name, wanted?.quantity, taken]),
			[['Beurre', 3, null]],
		);
	});

	test('says an item is already listed when its ingredient ran out in the meantime', async ({ assert }) => {
		const { ada, bob, householdId, id } = await sharedKitchen();
		const consume = await app.container.make(ConsumeIngredients);
		const update = await app.container.make(UpdateIngredient);
		const addItems = await app.container.make(AddShoppingItems);
		const removeItems = await app.container.make(RemoveShoppingItems);
		const restoreItem = await app.container.make(RestoreShoppingItem);

		const second = await overlap(
			() => consume.execute(ada, { householdId, items: [{ id, quantity: 8 }] }),
			() => addItems.execute(bob, { householdId, items: [{ name: 'Yaourts' }] }),
		);

		const { added, alreadyListed } = valueOf(second);
		const yogurts = await db.selectFrom('shopping_items').select('id').where('ingredient_id', '=', id).execute();
		assert.lengthOf(added, 0);
		assert.deepEqual(
			alreadyListed.map((item) => ({ id: item.id })),
			yogurts,
		);

		await update.execute(ada, { householdId, id, quantity: 1 });
		const removal = await removeItems.execute(ada, { householdId, ids: [yogurts[0].id] });
		const [removed] = valueOf(removal);

		const restored = await overlap(
			() => consume.execute(ada, { householdId, items: [{ id, quantity: 1 }] }),
			() =>
				restoreItem.execute(bob, {
					householdId,
					ingredientId: id,
					name: removed.name,
					wanted: removed.askedAmount,
					taken: removed.taken,
					askedBy: removed.askedBy,
					isAnswered: removed.need?.isAnswered ?? false,
					category: removed.category,
					state: removed.state,
					createdAt: removed.createdAt.toISOString(),
				}),
		);

		assert.isFalse(valueOf(restored).isRestored);
	});

	test('lists a product used up from its own sheet', async ({ assert }) => {
		const { ada, householdId, id } = await sharedKitchen();
		const update = await app.container.make(UpdateIngredient);
		const removeBatch = await app.container.make(RemoveIngredientBatch);
		const addBatch = await app.container.make(AddIngredientBatch);

		const listed = () =>
			db.selectFrom('shopping_items').select(['quantity', 'unit']).where('ingredient_id', '=', id).execute();

		await update.execute(ada, { householdId, id, quantity: 0 });
		const emptied = await listed();
		await db.deleteFrom('shopping_items').where('ingredient_id', '=', id).execute();

		const restocked = await addBatch.execute(ada, { householdId, id, quantity: 4, expiresOn: null });
		await removeBatch.execute(ada, { householdId, id, batchId: valueOf(restocked).batches[0].id });
		const removed = await listed();

		assert.deepEqual(emptied, [{ quantity: null, unit: null }]);
		assert.deepEqual(removed, emptied);
	});

	test('takes off the list what the pantry put there, once the stock is back at its threshold', async ({ assert }) => {
		const { ada, householdId, id } = await sharedKitchen();
		const update = await app.container.make(UpdateIngredient);
		const addBatch = await app.container.make(AddIngredientBatch);
		await update.execute(ada, { householdId, id, lowStockThreshold: 3, quantity: 3 });

		await update.execute(ada, { householdId, id, quantity: 2 });
		const low = await listedYogurts(id);
		await update.execute(ada, { householdId, id, quantity: 3 });
		const corrected = await listedYogurts(id);

		await update.execute(ada, { householdId, id, quantity: 0 });
		await addBatch.execute(ada, { householdId, id, quantity: 1, expiresOn: null });
		const stillLow = await listedYogurts(id);
		await addBatch.execute(ada, { householdId, id, quantity: 2, expiresOn: null });
		const bought = await listedYogurts(id);

		assert.deepEqual(low, [{ quantity: null, asked_by: 'pantry' }]);
		assert.deepEqual(stillLow, low);
		assert.deepEqual([corrected, bought], [[], []]);
	});

	test('wants what the stock lacks, unless the recipes need more or a member says how much', async ({ assert }) => {
		const { ada, household, householdId, id } = await sharedKitchen();
		const update = await app.container.make(UpdateIngredient);
		const updateNeeds = await app.container.make(UpdateNeeds);
		const updateItem = await app.container.make(UpdateShoppingItem);
		const addItems = await app.container.make(AddShoppingItems);
		const removeItems = await app.container.make(RemoveShoppingItems);
		const store = await app.container.make(StorePurchases);
		const shoppingList = await app.container.make(ShoppingListQuery);

		const yogurts = async () => {
			const items = await shoppingList.execute(ada, household);

			return items?.find(({ ingredientId }) => ingredientId === id);
		};

		const wanted = async () => (await yogurts())?.wanted?.quantity ?? null;

		const need = (quantity: number) =>
			updateNeeds.execute(ada, {
				householdId,
				needs: [{ ingredientId: id, name: 'Yaourts', amount: { quantity, unit: 'piece', container: null } }],
			});

		await update.execute(ada, { householdId, id, lowStockThreshold: 3, quantity: 3 });
		await update.execute(ada, { householdId, id, quantity: 1 });
		const low = await wanted();
		await addItems.execute(ada, { householdId, items: [{ name: 'Yaourts' }] });
		const askedAgain = await wanted();
		await removeItems.execute(ada, { householdId, ids: [(await yogurts())?.id ?? ''] });
		const written = await addItems.execute(ada, { householdId, items: [{ name: 'Yaourts' }] });
		await update.execute(ada, { householdId, id, quantity: 0 });
		const empty = await wanted();
		await need(1);
		const lessNeeded = await wanted();
		await need(5);
		const moreNeeded = await wanted();
		await updateNeeds.execute(ada, { householdId, needs: [] });

		const itemId = (await yogurts())?.id ?? '';
		await store.execute(ada, { householdId, purchases: [{ id: itemId }] });
		const stored = await storedQuantities();

		await update.execute(ada, { householdId, id, quantity: 1 });
		const listedId = (await yogurts())?.id ?? '';
		await updateItem.execute(ada, { householdId, id: listedId, wanted: { quantity: 6, unit: 'piece' } });
		await update.execute(ada, { householdId, id, quantity: 0 });
		const said = await wanted();

		assert.deepEqual([low, askedAgain, empty, lessNeeded, moreNeeded, said], [2, 2, 3, 3, 5, 6]);
		assert.containsSubset(valueOf(written).added, [{ askedBy: 'member', askedAmount: null }]);
		assert.deepEqual(stored, [3]);
	});

	test('wants at least what the stock lacks each time it goes down, even for an item of a member', async ({
		assert,
	}) => {
		const { ada, household, householdId, id } = await sharedKitchen();
		const update = await app.container.make(UpdateIngredient);
		const updateItem = await app.container.make(UpdateShoppingItem);
		const addItems = await app.container.make(AddShoppingItems);
		const shoppingList = await app.container.make(ShoppingListQuery);

		const yogurts = async () => {
			const items = await shoppingList.execute(ada, household);

			return items?.find(({ ingredientId }) => ingredientId === id);
		};

		const ask = (quantity: number) =>
			addItems.execute(ada, { householdId, items: [{ name: 'Yaourts', amount: { quantity, unit: 'piece' } }] });

		const wantedAt = async (quantity: number) => {
			await update.execute(ada, { householdId, id, quantity });

			return (await yogurts())?.wanted?.quantity;
		};

		await update.execute(ada, { householdId, id, lowStockThreshold: 4, quantity: 4 });
		await ask(2);
		const enough = await wantedAt(3);
		const raised = await wantedAt(1);
		const itemId = (await yogurts())?.id ?? '';
		await updateItem.execute(ada, { householdId, id: itemId, wanted: { quantity: 1, unit: 'piece' } });
		const less = (await yogurts())?.wanted?.quantity;
		const raisedAgain = await wantedAt(0);
		const back = await wantedAt(4);
		await ask(9);
		const more = await wantedAt(0);

		assert.deepEqual([enough, raised, less, raisedAgain, back, more], [2, 3, 1, 4, undefined, 9]);
	});

	test('keeps what a member asked for until enough of it comes in', async ({ assert }) => {
		const { ada, householdId, id } = await sharedKitchen();
		const update = await app.container.make(UpdateIngredient);
		const addBatch = await app.container.make(AddIngredientBatch);
		const addItems = await app.container.make(AddShoppingItems);

		const ask = (quantity?: number) =>
			addItems.execute(ada, {
				householdId,
				items: [{ name: 'Yaourts', amount: quantity ? { quantity, unit: 'piece' } : undefined }],
			});

		const buy = (quantity: number) => addBatch.execute(ada, { householdId, id, quantity, expiresOn: null });
		await update.execute(ada, { householdId, id, lowStockThreshold: 3, quantity: 3 });

		await ask();
		await update.execute(ada, { householdId, id, quantity: 2 });
		await update.execute(ada, { householdId, id, quantity: 4 });
		const corrected = await listedYogurts(id);
		await buy(1);
		const bought = await listedYogurts(id);

		await ask(2);
		await update.execute(ada, { householdId, id, quantity: 6 });
		const partlyCorrected = await listedYogurts(id);
		await buy(1);
		const partlyBought = await listedYogurts(id);
		await buy(1);
		const allBought = await listedYogurts(id);

		await ask(2);
		await update.execute(ada, { householdId, id, quantity: 10 });
		const allAdded = await listedYogurts(id);

		await update.execute(ada, { householdId, id, quantity: 0 });
		await db.deleteFrom('shopping_items').where('ingredient_id', '=', id).execute();
		await ask();
		await buy(1);
		const stillLow = await listedYogurts(id);

		assert.deepEqual(stillLow, [{ quantity: null, asked_by: 'pantry' }]);
		assert.deepEqual(corrected, [{ quantity: null, asked_by: 'member' }]);
		assert.deepEqual(partlyCorrected, [{ quantity: 2, asked_by: 'member' }]);
		assert.deepEqual(partlyBought, [{ quantity: 1, asked_by: 'member' }]);
		assert.deepEqual([bought, allBought, allAdded], [[], [], []]);
	});

	test('counts what comes in as it was asked for, and takes off what nothing compares', async ({ assert }) => {
		const { ada, household, householdId } = await sharedKitchen();
		const addIngredient = await app.container.make(AddIngredient);
		const addItems = await app.container.make(AddShoppingItems);
		const shoppingList = await app.container.make(ShoppingListQuery);
		const flour = { householdId, name: 'Farine', unit: 'g', category: 'starches', state: 'dry' } as const;
		const leeks = { householdId, name: 'Poireaux', unit: 'g', category: 'vegetables', expiresOn: null } as const;
		await addIngredient.execute(ada, { ...flour, quantity: 1000, container: 'packet', size: 1000 });
		await addIngredient.execute(ada, { ...leeks, quantity: 500 });

		await addItems.execute(ada, {
			householdId,
			items: [
				{ name: 'Farine', amount: { quantity: 3, unit: 'piece', container: 'packet' } },
				{ name: 'Poireaux', amount: { quantity: 2, unit: 'piece' } },
			],
		});

		await addIngredient.execute(ada, { ...flour, quantity: 1000, container: 'packet', size: 1000 });
		await addIngredient.execute(ada, { ...leeks, quantity: 500 });
		const listed = await shoppingList.execute(ada, household);

		assert.sameDeepMembers(
			(listed ?? []).map(({ name, wanted }) => [name, wanted?.quantity ?? null]),
			[
				['Lait', 1000],
				['Farine', 2],
			],
		);
	});

	test('keeps on the list what a purchase put away leaves to buy', async ({ assert }) => {
		const { ada, household, householdId, id, itemId } = await sharedKitchen();
		const update = await app.container.make(UpdateIngredient);
		const addItems = await app.container.make(AddShoppingItems);
		const updateItem = await app.container.make(UpdateShoppingItem);
		const removeItems = await app.container.make(RemoveShoppingItems);
		const store = await app.container.make(StorePurchases);
		const shoppingList = await app.container.make(ShoppingListQuery);
		await removeItems.execute(ada, { householdId, ids: [itemId] });
		await update.execute(ada, { householdId, id, lowStockThreshold: 3, quantity: 0 });
		const jars = (count: number) => ({ quantity: count * 420, unit: 'g', container: 'jar', size: 420 }) as const;

		const added = await addItems.execute(ada, {
			householdId,
			items: [
				{ name: 'Sauce basquaise', amount: jars(3) },
				{ name: 'Jambon', amount: { quantity: 500, unit: 'g' } },
				{ name: 'Bidule' },
			],
		});

		const [sauce, ham, thing] = valueOf(added).added;

		const listed = async () => {
			const items = await shoppingList.execute(ada, household);

			return (items ?? []).map(({ name, wanted, taken }) => [name, wanted.quantity, taken]);
		};

		const before = await shoppingList.execute(ada, household);
		const yogurts = before?.find(({ ingredientId }) => ingredientId === id)?.id ?? '';
		await updateItem.execute(ada, { householdId, id: sauce.id, taken: jars(1) });

		await store.execute(ada, {
			householdId,
			purchases: [
				{ id: sauce.id },
				{ id: ham.id, amount: { quantity: 480, unit: 'g' } },
				{ id: thing.id },
				{ id: yogurts, amount: { quantity: 1, unit: 'piece' } },
			],
		});

		const left = await listed();
		await store.execute(ada, { householdId, purchases: [{ id: sauce.id }, { id: yogurts }] });
		const emptied = await listed();

		assert.sameDeepMembers(left, [
			['Yaourts', 2, null],
			['Sauce basquaise', 840, null],
		]);
		assert.deepEqual(emptied, []);
	});

	test('leaves in the basket what somebody took, whatever comes in', async ({ assert }) => {
		const { ada, householdId, id } = await sharedKitchen();
		const update = await app.container.make(UpdateIngredient);
		const updateItem = await app.container.make(UpdateShoppingItem);
		const emptied = await update.execute(ada, { householdId, id, quantity: 0 });
		const itemId = valueOf(emptied).listed?.id ?? '';
		await updateItem.execute(ada, { householdId, id: itemId, taken: { quantity: 4, unit: 'piece' } });

		await update.execute(ada, { householdId, id, quantity: 4 });
		const listed = await listedYogurts(id);

		assert.lengthOf(listed, 1);
	});

	test('undoes at once the removal of a batch and the item it listed, but no other', async ({ assert }) => {
		const { ada, householdId, id } = await sharedKitchen();
		const update = await app.container.make(UpdateIngredient);
		const removeBatch = await app.container.make(RemoveIngredientBatch);
		const restoreBatch = await app.container.make(RestoreIngredientBatch);
		const addItems = await app.container.make(AddShoppingItems);
		await update.execute(ada, { householdId, id, quantity: 1 });
		await update.execute(ada, { householdId, id, lowStockThreshold: 3 });

		const undoRemoval = async (askInBetween: boolean) => {
			const [batch] = await storedBatches();
			const removal = await removeBatch.execute(ada, { householdId, id, batchId: batch.id });
			const { removed, listed } = valueOf(removal);
			const { expiry, ...amount } = removed;

			if (askInBetween) {
				await addItems.execute(ada, {
					householdId,
					items: [{ name: 'Yaourts', amount: { quantity: 1, unit: 'piece' } }],
				});
			}

			await restoreBatch.execute(ada, {
				householdId,
				id,
				...amount,
				expiresOn: expiry?.on ?? null,
				expiryKind: expiry?.kind,
				reason: 'undo',
				listedId: listed?.id,
			});

			return listedYogurts(id);
		};

		const before = await db.selectFrom('ingredient_batches').select(['quantity', 'expires_on']).execute();
		const undone = await undoRemoval(false);
		const after = await db.selectFrom('ingredient_batches').select(['quantity', 'expires_on']).execute();
		const asked = await undoRemoval(true);

		assert.deepEqual(after, before);
		assert.deepEqual(undone, []);
		assert.deepEqual(asked, [{ quantity: 1, asked_by: 'member' }]);
	});

	test('takes off the list what ran out once its batch is counted again, unless the stock is still low', async ({
		assert,
	}) => {
		const { ada, householdId, id } = await sharedKitchen();
		const update = await app.container.make(UpdateIngredient);
		const restoreBatch = await app.container.make(RestoreIngredientBatch);

		const countAgain = async (lowStockThreshold: number) => {
			await update.execute(ada, { householdId, id, quantity: 4, lowStockThreshold });
			await update.execute(ada, { householdId, id, quantity: 0 });
			const ranOut = await listedYogurts(id);
			const batch = { quantity: 1, unit: 'piece', container: null, size: null, expiresOn: inDays(3) } as const;
			await restoreBatch.execute(ada, { householdId, id, ...batch, reason: 'correction' });

			return [ranOut, await listedYogurts(id)];
		};

		const byPantry = [{ quantity: null, asked_by: 'pantry' }];
		const enough = await countAgain(0);
		const low = await countAgain(3);

		assert.deepEqual(enough, [byPantry, []]);
		assert.deepEqual(low, [byPantry, byPantry]);
	});

	test('keeps the item of a member when the removal that raised it is undone', async ({ assert }) => {
		const { ada, householdId } = await sharedKitchen();
		const addIngredient = await app.container.make(AddIngredient);
		const addItems = await app.container.make(AddShoppingItems);
		const removeBatch = await app.container.make(RemoveIngredientBatch);
		const restoreBatch = await app.container.make(RestoreIngredientBatch);
		const rice = { name: 'Riz', unit: 'piece', category: 'starches', state: 'dry' } as const;
		const added = await addIngredient.execute(ada, { ...rice, householdId, quantity: 3, lowStockThreshold: 3 });
		const { id, batches } = valueOf(added);
		await addItems.execute(ada, { householdId, items: [{ name: 'Riz', amount: { quantity: 1, unit: 'piece' } }] });

		const removal = await removeBatch.execute(ada, { householdId, id, batchId: batches[0].id });
		const raised = await listedYogurts(id);
		const { removed, listed } = valueOf(removal);
		const { expiry, ...amount } = removed;

		await restoreBatch.execute(ada, {
			householdId,
			id,
			...amount,
			expiresOn: expiry?.on ?? null,
			reason: 'undo',
			listedId: listed?.id,
		});
		const undone = await listedYogurts(id);

		assert.deepEqual(raised, [{ quantity: null, asked_by: 'pantry' }]);
		assert.deepEqual(undone, raised);
	});

	test('keeps two sizes of a product in one ingredient, and says what each batch holds', async ({ assert }) => {
		const { ada, householdId } = await sharedKitchen();
		const addIngredient = await app.container.make(AddIngredient);
		const addBatch = await app.container.make(AddIngredientBatch);
		const updateBatch = await app.container.make(UpdateIngredientBatch);
		const inventory = await app.container.make(InventoryQuery);
		const sauce = { householdId, name: 'Sauce tomate', unit: 'g', category: 'condiments', container: 'jar' } as const;

		const added = await addIngredient.execute(ada, { ...sauce, quantity: 840, size: 420, expiresOn: inDays(30) });
		await addIngredient.execute(ada, { ...sauce, quantity: 1000, size: 1000 });
		const { id, batches } = valueOf(added);
		const uncounted = await addBatch.execute(ada, { householdId, id, quantity: 500, unit: 'g', container: 'jar' });
		const pantry = await inventory.execute(ada, { householdId, search: 'sauce' });

		const opened = await updateBatch.execute(ada, {
			householdId,
			id,
			batchId: batches[0].id,
			quantity: 3,
			unit: 'piece',
			container: 'jar',
		});

		assert.deepEqual(uncounted, { ok: false, error: { type: 'invalid_pack' } });
		assert.lengthOf(pantry ?? [], 1);
		assert.containsSubset(pantry?.[0], { quantity: 1840, unit: 'g', container: null });
		assert.deepEqual(
			pantry?.[0].batches.map(({ quantity, container, size }) => [quantity, container, size]),
			[
				[840, 'jar', 420],
				[1000, 'jar', 1000],
			],
		);
		assert.containsSubset(valueOf(opened).ingredient, { quantity: 4, unit: 'piece' });
	});

	test('asks and shows no date in a household that follows none, and keeps those said before', async ({ assert }) => {
		const { ada, householdId } = await sharedKitchen();
		const addIngredient = await app.container.make(AddIngredient);
		const addIngredients = await app.container.make(AddIngredients);
		const addBatch = await app.container.make(AddIngredientBatch);
		const updateBatch = await app.container.make(UpdateIngredientBatch);
		const updateSettings = await app.container.make(UpdateInventorySettings);
		const inventory = await app.container.make(InventoryQuery);
		const cream = { name: 'Crème', quantity: 2, unit: 'piece', category: 'dairy', state: 'fresh' } as const;
		const tomorrow = inDays(1);

		const dated = await addIngredient.execute(ada, {
			...cream,
			householdId,
			expiresOn: tomorrow,
			expiryKind: 'use_by',
		});

		const { id, batches } = valueOf(dated);

		await updateSettings.execute(ada, { householdId, tracksExpiry: false });
		const added = await addIngredients.execute(ada, { householdId, ingredients: [{ ...cream, name: 'Skyr' }] });
		const restocked = await addBatch.execute(ada, { householdId, id, quantity: 1 });
		await updateBatch.execute(ada, { householdId, id, batchId: batches[0].id, quantity: 3 });
		const [hidden] = (await inventory.execute(ada, { householdId, search: 'crème' })) ?? [];
		const expiring = await inventory.execute(ada, { householdId, expiringWithinDays: 30 });
		await updateSettings.execute(ada, { householdId, tracksExpiry: true });
		const [shown] = (await inventory.execute(ada, { householdId, search: 'crème' })) ?? [];

		assert.isTrue(added.ok);
		assert.isTrue(restocked.ok);
		assert.containsSubset(hidden, {
			quantity: 4,
			expiryStatus: 'none',
			isUrgent: false,
			expiresOn: null,
			daysLeft: null,
		});
		assert.deepEqual(
			hidden.batches.map(({ expiresOn, expiryKind }) => [expiresOn, expiryKind]),
			[
				[null, null],
				[null, null],
			],
		);
		assert.deepEqual(expiring, []);
		assert.containsSubset(shown, { quantity: 4, expiryStatus: 'soon', isUrgent: true, expiresOn: tomorrow });
	});

	test('tells which batches are urgent, not only their ingredient', async ({ assert }) => {
		const { ada, householdId } = await sharedKitchen();
		const addIngredient = await app.container.make(AddIngredient);
		const inventory = await app.container.make(InventoryQuery);
		const milk = { householdId, name: 'Lait', quantity: 1, unit: 'piece', category: 'dairy', state: 'fresh' } as const;

		for (const expiresOn of [inDays(1), inDays(60), null]) {
			await addIngredient.execute(ada, { ...milk, expiresOn });
		}

		const [view] = (await inventory.execute(ada, { householdId, search: 'lait' })) ?? [];

		assert.isTrue(view.isUrgent);
		assert.deepEqual(
			view.batches.map(({ expiresOn, isUrgent }) => [expiresOn, isUrgent]),
			[
				[inDays(1), true],
				[inDays(60), false],
				[null, false],
			],
		);
	});

	test('stores beside its ingredient a purchase that cannot be counted with it', async ({ assert }) => {
		const { ada, householdId } = await sharedKitchen();
		const addIngredient = await app.container.make(AddIngredient);
		const addItems = await app.container.make(AddShoppingItems);
		const store = await app.container.make(StorePurchases);
		const inventory = await app.container.make(InventoryQuery);
		await addIngredient.execute(ada, {
			householdId,
			name: 'Oignons',
			quantity: 500,
			unit: 'g',
			category: 'vegetables',
			expiresOn: null,
		});
		const listed = await addItems.execute(ada, { householdId, items: [{ name: 'Oignons' }] });
		const [{ id }] = valueOf(listed).added;

		await store.execute(ada, { householdId, purchases: [{ id, amount: { quantity: 3, unit: 'piece' } }] });

		const onions = await inventory.execute(ada, { householdId, search: 'oignons' });
		assert.sameDeepMembers(onions?.map(({ quantity, unit }) => [quantity, unit]) ?? [], [
			[500, 'g'],
			[3, 'piece'],
		]);
	});

	test('searches a name as it is written, and leaves what is frozen out of what expires', async ({ assert }) => {
		const { ada, householdId } = await sharedKitchen();
		const addIngredient = await app.container.make(AddIngredient);
		const inventory = await app.container.make(InventoryQuery);
		const chocolate = { householdId, name: 'Chocolat 70 %', quantity: 1, unit: 'piece', category: 'sweets' } as const;
		await addIngredient.execute(ada, { ...chocolate, state: 'dry' });
		await addIngredient.execute(ada, {
			householdId,
			name: 'Petits pois',
			quantity: 500,
			unit: 'g',
			category: 'vegetables',
			state: 'frozen',
			expiresOn: inDays(1),
		});

		const names = async (filters: Omit<Parameters<InventoryQuery['execute']>[1], 'householdId'>) => {
			const ingredients = await inventory.execute(ada, { householdId, ...filters });

			return ingredients?.map(({ name }) => name);
		};

		const found = {
			percent: await names({ search: '%' }),
			underscore: await names({ search: '_' }),
			category: await names({ category: 'dairy' }),
			state: await names({ state: 'frozen' }),
			expiring: await names({ expiringWithinDays: 3 }),
		};

		assert.deepEqual(found, {
			percent: ['Chocolat 70 %'],
			underscore: [],
			category: ['Yaourts'],
			state: ['Petits pois'],
			expiring: ['Yaourts'],
		});
	});

	test('dates eggs with a best before date, however they reach the pantry', async ({ assert }) => {
		const { ada, householdId } = await sharedKitchen();
		const addIngredient = await app.container.make(AddIngredient);
		const addBatch = await app.container.make(AddIngredientBatch);
		const addItems = await app.container.make(AddShoppingItems);
		const store = await app.container.make(StorePurchases);
		const inventory = await app.container.make(InventoryQuery);

		const listed = await addItems.execute(ada, { householdId, items: [{ name: 'Œufs' }] });
		const [item] = valueOf(listed).added;

		const stored = await store.execute(ada, {
			householdId,
			purchases: [{ id: item.id, amount: { quantity: 6, unit: 'piece' }, expiresOn: inDays(10) }],
		});

		const [{ id }] = valueOf(stored).ingredients;
		await addBatch.execute(ada, { householdId, id, quantity: 6, expiresOn: inDays(20) });
		await addIngredient.execute(ada, {
			householdId,
			name: 'oeufs',
			quantity: 6,
			unit: 'piece',
			category: 'dairy',
			expiresOn: inDays(30),
		});

		const pantry = await inventory.execute(ada, { householdId, search: 'oeufs' });

		assert.containsSubset(pantry, [{ id, quantity: 18, defaultExpiryKind: 'best_before' }]);
		assert.deepEqual(
			pantry?.[0].batches.map(({ expiryKind }) => expiryKind),
			['best_before', 'best_before', 'best_before'],
		);
	});

	test('makes one ingredient of a product two members add at once', async ({ assert }) => {
		const { ada, bob, householdId } = await sharedKitchen();
		const addIngredient = await app.container.make(AddIngredient);

		const add = (user: User) =>
			addIngredient.execute(user, { householdId, name: 'Farine', quantity: 1000, unit: 'g', category: 'starches' });

		await overlap(
			() => add(ada),
			() => add(bob),
		);

		const flour = await db
			.selectFrom('ingredients')
			.innerJoin('ingredient_batches', 'ingredient_batches.ingredient_id', 'ingredients.id')
			.select(['ingredients.name', 'ingredient_batches.quantity'])
			.where('ingredients.name', '=', 'Farine')
			.execute();

		assert.deepEqual(flour, [{ name: 'Farine', quantity: 2000 }]);
	});
});
