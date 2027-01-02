import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { today } from '#core/dates';
import { ok } from '#core/result';
import { CreateHousehold } from '#households/actions/create_household';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import { DiscardReceipt } from '#inventory/actions/discard_receipt';
import { ReadReceipt } from '#inventory/actions/read_receipt';
import { StoreReceipt } from '#inventory/actions/store_receipt';
import { StoreTripItem } from '#inventory/actions/store_trip_item';
import { UpdateShoppingItem } from '#inventory/actions/update_shopping_item';
import { checkedReceipt, filedLine, MONTHLY_RECEIPTS_PER_ACCOUNT } from '#inventory/domain/receipt';
import { MonthSpendingQuery } from '#inventory/queries/month_spending_query';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ReceiptQuery } from '#inventory/queries/receipt_query';
import { ReceiptsToCheckQuery } from '#inventory/queries/receipts_to_check_query';
import { ShoppingTripQuery } from '#inventory/queries/shopping_trip_query';
import { db } from '#shared/services/db';
import { joinHousehold, ownHousehold } from '#tests/helpers/households';
import { addReading, CHICKEN_LINE, fakeReceiptReader, RECEIPT, restoreReceiptReader } from '#tests/helpers/receipts';
import { valueOf } from '#tests/helpers/results';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { PantryProduct } from '#inventory/domain/pantry_product';
import type { RememberedLine } from '#inventory/domain/receipt';
import type { RawReceipt } from '#inventory/domain/receipt_schema';

const FILES = [{ mediaType: 'image/jpeg', data: 'cGhvdG8=' } as const];

const BOUGHT_CHICKEN = {
	name: 'Poulet',
	category: 'meat',
	state: 'fresh',
	isFood: true,
	amount: { quantity: 1000, unit: 'g', container: 'packet', size: 1000 },
	price: 899,
	isStocked: true,
} as const;

const DETERGENT = {
	name: 'Lessive',
	category: 'household',
	state: 'dry',
	isFood: false,
	amount: { quantity: 1, unit: 'piece' },
	price: 650,
	isStocked: false,
} as const;

/**
 * Half a kilogram of chicken in stock, chicken, detergent and milk on the list.
 */
async function kitchen() {
	const ada = await createUser('ada@example.com');
	const bob = await createUser('bob@example.com');
	await joinHousehold(bob, ada);
	const household = await ownHousehold(ada);
	const householdId = household.toString();
	const addIngredient = await app.container.make(AddIngredient);
	const addItems = await app.container.make(AddShoppingItems);

	const added = await addIngredient.execute(ada, {
		householdId,
		name: 'Poulet',
		quantity: 500,
		unit: 'g',
		category: 'meat',
		state: 'fresh',
		expiresOn: null,
		lowStockThreshold: null,
	});

	const chickenId = valueOf(added).id;

	await addItems.execute(ada, {
		householdId,
		items: [{ name: 'Poulet' }, { name: 'Lessive' }, { name: 'Lait' }],
	});

	return { ada, bob, household, householdId, chickenId };
}

async function stockAndList() {
	const batches = await db.selectFrom('ingredient_batches').select('quantity').orderBy('quantity').execute();
	const items = await db.selectFrom('shopping_items').select('name').orderBy('name').execute();

	return { quantities: batches.map(({ quantity }) => quantity), listed: items.map(({ name }) => name) };
}

/**
 * Aldi prints all its sauces alike.
 */
function sauceReceipt(prices: number[], basketItem: string | null = null): RawReceipt {
	const text = 'SAUCES POUR PATES 400 ML';
	const line = { ...CHICKEN_LINE, text, product: null, basketItem, name: 'Sauce', state: 'dry' as const };

	return { ...RECEIPT, shop: 'Aldi', lines: prices.map((price) => ({ ...line, price })) };
}

function sauce(tripId: string, name: string): RememberedLine {
	const text = 'SAUCES POUR PATES 400 ML';

	return { tripId, shop: 'Aldi', text, ingredientId: null, name, category: 'condiments', isFood: true };
}

test.group('Reading checked', () => {
	const product: PantryProduct = {
		id: 'chicken',
		name: 'Poulet',
		unit: 'g',
		category: 'meat',
		state: 'frozen',
		quantity: 500,
		lowStockThreshold: 0,
		lastPack: { container: null, size: null, sizeUnit: null },
	};

	test('takes the name, category and state of the product of the pantry', ({ assert }) => {
		const { lines } = checkedReceipt(RECEIPT, { products: [product], basket: [], remembered: [] }, '2026-12-30');

		assert.containsSubset(lines, [{ productId: 'chicken', name: 'Poulet', state: 'frozen', price: 899 }]);
	});

	test('files what is no food with the household products, always dry', ({ assert }) => {
		const line = { ...CHICKEN_LINE, product: null, name: 'Mouchoirs', category: 'other', isFood: false } as const;
		const receipt = { ...RECEIPT, lines: [line, { ...line, name: 'Gomasio', isFood: true }] };
		const { lines } = checkedReceipt(receipt, { products: [], basket: [], remembered: [] }, '2026-12-30');

		assert.deepEqual(
			lines.map(({ name, category, state }) => [name, category, state]),
			[
				['Mouchoirs', 'household', 'dry'],
				['Gomasio', 'other', line.state],
			],
		);
	});

	test('trusts neither an unknown product, nor an impossible pack, date or price', ({ assert }) => {
		const line = { ...CHICKEN_LINE, product: 'Dinde', container: null, quantity: 0, price: -20 };

		const receipt = checkedReceipt(
			{ ...RECEIPT, boughtOn: '2027-01-02', total: 0, lines: [line] },
			{ products: [product], basket: [], remembered: [] },
			'2026-12-30',
		);

		assert.equal(receipt.boughtOn, '2026-12-30');
		assert.isNull(receipt.total);
		assert.containsSubset(receipt.lines, [
			{ name: 'Dinde', productId: null, price: 0, amount: { quantity: 1, container: null, size: null } },
		]);
	});

	test('knows a line stored from another shop of the group, not from another group', ({ assert }) => {
		const line = { ...CHICKEN_LINE, product: null, basketItem: 'Volaille', name: 'Volaille', isSure: false };

		const remembered = {
			tripId: 'trip',
			shop: 'Carrefour Market',
			text: line.text,
			ingredientId: null,
			name: 'Pintade',
			category: 'meat',
			isFood: true,
		} as const;

		const linesOf = (shop: string) =>
			checkedReceipt(
				{ ...RECEIPT, shop, lines: [line] },
				{
					products: [],
					basket: [{ id: 'item', name: 'Volaille', ingredientId: null, state: 'fresh' }],
					remembered: [remembered],
				},
				'2026-12-30',
			).lines;

		assert.containsSubset(linesOf('CARREFOUR CITY'), [{ name: 'Pintade', isSure: true, itemId: 'item' }]);
		assert.containsSubset(linesOf('Lidl'), [{ name: 'Volaille', isSure: false, itemId: 'item' }]);
	});

	test('asks for the product when one receipt had several under the same text, the last one first', ({ assert }) => {
		const [line] = sauceReceipt([115]).lines;
		const remembered = [sauce('later', 'Arrabbiata'), sauce('first', 'Basquaise'), sauce('first', 'Arrabbiata')];

		const { lines } = checkedReceipt(sauceReceipt([115]), { products: [], basket: [], remembered }, '2026-12-17');

		assert.containsSubset(lines, [{ name: line.text, productId: null, isSure: false, itemId: null }]);
		assert.deepEqual(
			lines[0].choices?.map(({ name }) => name),
			['Arrabbiata', 'Basquaise'],
		);
	});

	test('takes a product stored otherwise on a later receipt for a correction', ({ assert }) => {
		const remembered = [sauce('later', 'Arrabbiata'), sauce('first', 'Basquaise'), sauce('first', 'Basquaise')];

		const { lines } = checkedReceipt(sauceReceipt([115]), { products: [], basket: [], remembered }, '2026-12-17');

		assert.containsSubset(lines, [{ name: 'Arrabbiata', isSure: true }]);
		assert.isUndefined(lines[0].choices);
	});

	test('lets the basket settle lines printed alike: {title}')
		.with([
			{ title: 'one of each', prices: [115, 115], taken: ['Basquaise', 'Arrabbiata'], isSettled: true },
			{
				title: 'the one the model sees',
				prices: [115],
				taken: ['Basquaise'],
				basketItem: 'Basquaise',
				isSettled: true,
			},
			{ title: 'a sauce the model doubts', prices: [115], taken: ['Basquaise', 'Pesto'], isSettled: false },
			{ title: 'one line for two', prices: [115], taken: ['Basquaise', 'Arrabbiata'], isSettled: false },
			{ title: 'two lines for one', prices: [115, 115], taken: ['Basquaise'], isSettled: false },
			{ title: 'not at the same price', prices: [115, 230], taken: ['Basquaise', 'Arrabbiata'], isSettled: false },
			{
				title: 'an old receipt',
				prices: [115, 115],
				taken: ['Basquaise', 'Arrabbiata'],
				today: '2026-12-30',
				isSettled: false,
			},
			{ title: 'a new sauce', prices: [115], taken: ['Basquaise', 'Pesto'], basketItem: 'Pesto', isSettled: false },
		])
		.run(({ assert }, { prices, taken, basketItem = null, today: day = '2026-12-17', isSettled }) => {
			const remembered = [sauce('trip', 'Arrabbiata'), sauce('trip', 'Basquaise')];
			const basket = taken.map((name) => ({ id: name, name, ingredientId: null, state: 'dry' as const }));

			const { lines } = checkedReceipt(sauceReceipt(prices, basketItem), { products: [], basket, remembered }, day);

			assert.isTrue(
				lines.every(({ isSure, choices }) => isSure === isSettled && (choices === undefined) === isSettled),
			);

			if (isSettled) {
				assert.sameMembers(
					lines.map(({ itemId }) => itemId),
					taken,
				);
			}
		});

	test('tells the fresh product of the basket from the frozen one of the same name', ({ assert }) => {
		const products = [
			{ ...product, id: 'fresh', state: 'fresh' as const },
			{ ...product, id: 'frozen', state: 'frozen' as const },
		];

		const remembered = products.map(({ id, name }) => ({ ...sauce('trip', name), ingredientId: id }));
		const basket = [{ id: 'item', name: product.name, ingredientId: 'frozen', state: 'frozen' as const }];

		const known = { products, basket, remembered };

		const { lines } = checkedReceipt(sauceReceipt([115, 115]), known, '2026-12-17');
		const alone = checkedReceipt(sauceReceipt([115], product.name), known, '2026-12-17');

		assert.containsSubset(alone.lines, [{ productId: 'frozen', isSure: true }]);

		assert.deepEqual(
			lines.map(({ choices }) => choices?.map(({ state }) => state)),
			[
				['fresh', 'frozen'],
				['fresh', 'frozen'],
			],
		);
	});

	test('takes the sum of the lines for a total cut off the picture', ({ assert }) => {
		const lines = [CHICKEN_LINE, { ...CHICKEN_LINE, price: 101 }];

		assert.equal(
			checkedReceipt({ ...RECEIPT, total: null, lines }, { products: [], basket: [], remembered: [] }, '2026-12-30')
				.total,
			1000,
		);
	});
});

test.group('Receipts', (group) => {
	group.each.setup(async () => {
		await resetState();

		return () => restoreReceiptReader();
	});

	test('reads a receipt with the products of the household, and keeps it for its members to check', async ({
		assert,
	}) => {
		const { ada, bob, household, householdId, chickenId } = await kitchen();
		const reader = fakeReceiptReader(ok(RECEIPT));
		const readReceipt = await app.container.make(ReadReceipt);
		const receipts = await app.container.make(ReceiptsToCheckQuery);

		const read = await readReceipt.execute(ada, { householdId, files: FILES });

		const toCheck = await receipts.execute(bob, household);
		assert.sameMembers(reader.known.products, ['Poulet', 'Lessive', 'Lait']);
		assert.containsSubset(toCheck, [
			{ id: valueOf(read).id, shop: { name: 'Lidl', town: 'Auch' }, lines: [{ productId: chickenId }] },
		]);
	});

	test('counts a file that is no receipt, but not a service out of reach', async ({ assert }) => {
		const { ada, householdId } = await kitchen();
		fakeReceiptReader({ ok: false, error: { type: 'receipt_reader_unavailable' } });
		const unavailable = await app.container.make(ReadReceipt);
		const first = await unavailable.execute(ada, { householdId, files: FILES });
		const afterFirst = await db.selectFrom('receipt_readings').select('id').execute();
		fakeReceiptReader({ ok: false, error: { type: 'receipt_unreadable' } });
		const unreadable = await app.container.make(ReadReceipt);

		const second = await unreadable.execute(ada, { householdId, files: FILES });

		const afterSecond = await db.selectFrom('receipt_readings').select('content').execute();
		assert.deepEqual(first, { ok: false, error: { type: 'receipt_reader_unavailable' } });
		assert.lengthOf(afterFirst, 0);
		assert.deepEqual(second, { ok: false, error: { type: 'receipt_unreadable' } });
		assert.deepEqual(afterSecond, [{ content: null }]);
	});

	test('stops at the readings of the account this month, whatever the household and those thrown away included', async ({
		assert,
	}) => {
		const { ada, bob, household, householdId } = await kitchen();
		const createHousehold = await app.container.make(CreateHousehold);
		const otherHousehold = await createHousehold.execute(ada);
		fakeReceiptReader(ok(RECEIPT));
		const readReceipt = await app.container.make(ReadReceipt);
		const discard = await app.container.make(DiscardReceipt);

		for (let count = 0; count < MONTHLY_RECEIPTS_PER_ACCOUNT; count++) {
			await addReading(ada, household);
		}

		const { id } = await db.selectFrom('receipt_readings').select('id').executeTakeFirstOrThrow();
		await discard.execute(ada, { householdId, id });

		const refused = await readReceipt.execute(ada, { householdId, files: FILES });
		const elsewhere = await readReceipt.execute(ada, { householdId: otherHousehold.toString(), files: FILES });
		const byBob = await readReceipt.execute(bob, { householdId, files: FILES });
		await db
			.updateTable('receipt_readings')
			.set({ created_at: new Date('2026-01-15') })
			.execute();
		const nextMonth = await readReceipt.execute(ada, { householdId, files: FILES });

		assert.deepEqual(refused, {
			ok: false,
			error: { type: 'receipt_quota_reached', limit: MONTHLY_RECEIPTS_PER_ACCOUNT },
		});
		assert.deepEqual(elsewhere, refused);
		assert.isTrue(byBob.ok);
		assert.isTrue(nextMonth.ok);
	});

	test('stores the food, takes what was bought off the list and remembers each price', async ({ assert }) => {
		const { ada, bob, household, householdId, chickenId } = await kitchen();
		const storeReceipt = await app.container.make(StoreReceipt);
		const monthSpending = await app.container.make(MonthSpendingQuery);
		const readingId = await addReading(ada, household);

		const receipt = {
			householdId,
			readingId,
			shop: { name: 'Lidl', town: null },
			boughtOn: today(ada.timeZone),
			total: 1549,
			lines: [{ ...BOUGHT_CHICKEN, productId: chickenId }, DETERGENT],
		};

		const stored = await storeReceipt.execute(bob, receipt);
		const again = await storeReceipt.execute(ada, receipt);

		const month = await monthSpending.execute(ada, household, {});
		const after = await stockAndList();
		assert.equal(valueOf(stored).storedCount, 1);
		assert.isFalse(again.ok);
		assert.deepEqual(after, { quantities: [500, 1000], listed: ['Lait'] });
		assert.deepEqual(month?.spending, { total: 1549, food: 899, nonFood: 650 });
		assert.deepEqual(month?.categories, [{ category: 'meat', total: 899 }]);
	});

	test('makes a household product of what is no food, whoever sends the receipt', async ({ assert }) => {
		const { ada, householdId } = await kitchen();
		const storeReceipt = await app.container.make(StoreReceipt);

		await storeReceipt.execute(ada, {
			householdId,
			shop: null,
			boughtOn: '2026-10-05',
			total: null,
			lines: [
				{ ...DETERGENT, name: 'Cabas', category: 'other', price: 100 },
				{ ...DETERGENT, name: 'Savon', isFood: true, price: 300 },
				{ ...BOUGHT_CHICKEN, price: 900 },
			],
		});

		const items = await db.selectFrom('shopping_trip_items').select(['name', 'category', 'is_food']).execute();
		const trip = await db.selectFrom('shopping_trips').select('non_food_total').executeTakeFirst();

		assert.sameDeepMembers(items, [
			{ name: 'Cabas', category: 'household', is_food: false },
			{ name: 'Savon', category: 'household', is_food: false },
			{ name: 'Poulet', category: 'meat', is_food: true },
		]);
		assert.equal(trip?.non_food_total, 400);
	});

	test('keeps the category of a product of the pantry, food or not', ({ assert }) => {
		const filed = (category: 'household' | 'other', isFood: boolean) =>
			filedLine({ category: 'dairy', isFood }, { category });

		assert.deepEqual(filed('household', true), { category: 'household', isFood: false });
		assert.deepEqual(filed('other', false), { category: 'other', isFood: false });
		assert.deepEqual(filed('other', true), { category: 'other', isFood: true });
	});

	test('counts once a product that comes on several lines', async ({ assert }) => {
		const { ada, household, householdId } = await kitchen();
		const storeReceipt = await app.container.make(StoreReceipt);
		const shoppingTrip = await app.container.make(ShoppingTripQuery);
		const coffee = { ...BOUGHT_CHICKEN, name: 'Cappuccino', category: 'drinks', state: 'dry' } as const;

		const stored = await storeReceipt.execute(ada, {
			householdId,
			shop: null,
			boughtOn: today(ada.timeZone),
			total: null,
			lines: [
				{ ...coffee, text: 'CAPPUCCINO CHOCO' },
				{ ...coffee, text: 'CAPPUCCINO CARAMEL', price: 199 },
			],
		});

		const trip = await shoppingTrip.execute(ada, household, valueOf(stored).tripId);
		assert.equal(valueOf(stored).storedCount, 1);
		assert.containsSubset(trip?.items, [{ price: 899 }, { price: 199 }]);
	});

	test('counts down each line of a product from what a member asked for', async ({ assert }) => {
		const { ada, householdId, chickenId } = await kitchen();
		const addItems = await app.container.make(AddShoppingItems);
		const storeReceipt = await app.container.make(StoreReceipt);
		const four = { quantity: 4000, unit: 'g', container: 'packet', size: 1000 } as const;
		await addItems.execute(ada, { householdId, items: [{ name: 'Poulet', amount: four }] });

		const stored = await storeReceipt.execute(ada, {
			householdId,
			shop: null,
			boughtOn: today(ada.timeZone),
			total: null,
			lines: [
				{ ...BOUGHT_CHICKEN, productId: chickenId },
				{ ...BOUGHT_CHICKEN, productId: chickenId },
			],
		});

		const items = await db
			.selectFrom('shopping_items')
			.select(['quantity', 'taken_quantity'])
			.where('ingredient_id', '=', chickenId)
			.execute();

		assert.isTrue(stored.ok);
		assert.deepEqual(items, [{ quantity: 2000, taken_quantity: null }]);
	});

	test('only remembers an old receipt', async ({ assert }) => {
		const { ada, household, householdId, chickenId } = await kitchen();
		const storeReceipt = await app.container.make(StoreReceipt);
		const monthSpending = await app.container.make(MonthSpendingQuery);
		const before = await stockAndList();

		const stored = await storeReceipt.execute(ada, {
			householdId,
			shop: null,
			boughtOn: '2026-10-05',
			total: 899,
			lines: [{ ...BOUGHT_CHICKEN, productId: chickenId, isStocked: false }],
		});

		const october = await monthSpending.execute(ada, household, { month: '2026-10' });
		const after = await stockAndList();
		assert.equal(valueOf(stored).storedCount, 0);
		assert.deepEqual(after, before);
		assert.equal(october?.spending.total, 899);
	});

	test('offers to store the food, what the list wanted and what the pantry knows, for a recent receipt only', async ({
		assert,
	}) => {
		const { ada, household, householdId } = await kitchen();
		const addIngredient = await app.container.make(AddIngredient);
		const receiptQuery = await app.container.make(ReceiptQuery);

		await addIngredient.execute(ada, {
			householdId,
			name: 'Éponges',
			quantity: 1,
			unit: 'piece',
			category: 'other',
			state: 'dry',
			expiresOn: null,
			lowStockThreshold: null,
		});

		const other = { ...CHICKEN_LINE, product: null, category: 'other', state: 'dry', isFood: false } as const;
		const names = ['Lessive', 'Éponges', 'Perceuse'];
		const lines = [{ ...CHICKEN_LINE, product: null, name: 'Riz' }, ...names.map((name) => ({ ...other, name }))];

		const read = async (boughtOn: string) => {
			fakeReceiptReader(ok({ ...RECEIPT, boughtOn, lines }));
			const readReceipt = await app.container.make(ReadReceipt);
			const reading = await readReceipt.execute(ada, { householdId, files: FILES });
			const receipt = await receiptQuery.execute(ada, household, valueOf(reading).id);

			return receipt?.lines.map(({ name, itemId, isStocked }) => ({ name, isListed: itemId !== null, isStocked }));
		};

		const recent = await read(today(ada.timeZone));
		const old = await read('2026-01-15');

		assert.deepEqual(recent, [
			{ name: 'Riz', isListed: false, isStocked: true },
			{ name: 'Lessive', isListed: true, isStocked: true },
			{ name: 'Éponges', isListed: false, isStocked: true },
			{ name: 'Perceuse', isListed: false, isStocked: false },
		]);
		assert.isTrue(old?.every(({ isListed, isStocked }) => !isListed && !isStocked));
	});

	test('links a line to what the basket holds under another name, and keeps the name of the list', async ({
		assert,
	}) => {
		const { ada, household, householdId } = await kitchen();
		const addItems = await app.container.make(AddShoppingItems);
		const updateItem = await app.container.make(UpdateShoppingItem);
		const receiptQuery = await app.container.make(ReceiptQuery);
		const storeReceipt = await app.container.make(StoreReceipt);
		const taken = { quantity: 420, unit: 'g', container: 'packet', size: 70 } as const;
		await addItems.execute(ada, { householdId, items: [{ name: 'Râpé (pour les pâtes)' }] });

		const { id: itemId } = await db
			.selectFrom('shopping_items')
			.select('id')
			.where('name', 'like', 'Râpé%')
			.executeTakeFirstOrThrow();

		await updateItem.execute(ada, { householdId, id: itemId, taken });

		const line = {
			...CHICKEN_LINE,
			text: 'EMMENTAL 3X70G',
			product: null,
			basketItem: 'Râpé (pour les pâtes)',
			name: 'Emmental',
		};

		const boughtOn = today(ada.timeZone);
		const reader = fakeReceiptReader(ok({ ...RECEIPT, boughtOn, lines: [line] }));
		const readReceipt = await app.container.make(ReadReceipt);
		const reading = await readReceipt.execute(ada, { householdId, files: FILES });
		const readingId = valueOf(reading).id;
		const receipt = await receiptQuery.execute(ada, household, readingId);

		await storeReceipt.execute(ada, {
			householdId,
			readingId,
			shop: { name: 'Lidl', town: null },
			boughtOn,
			total: null,
			lines: [{ ...BOUGHT_CHICKEN, text: line.text, name: 'Râpé', itemId }],
		});

		fakeReceiptReader(ok({ ...RECEIPT, boughtOn, total: 500, lines: [line] }));
		const readAgain = await app.container.make(ReadReceipt);
		await readAgain.execute(ada, { householdId, files: FILES });

		const receipts = await app.container.make(ReceiptsToCheckQuery);
		const { listed } = await stockAndList();
		const toCheck = await receipts.execute(ada, household);
		assert.containsSubset(reader.known.basket, [{ name: 'Râpé (pour les pâtes)', taken }]);
		assert.containsSubset(receipt, { lines: [{ name: 'Emmental', itemId }], basket: [{ id: itemId, name: 'Râpé' }] });
		assert.deepEqual(listed, ['Lait', 'Lessive', 'Poulet']);
		assert.containsSubset(toCheck, [{ lines: [{ name: 'Râpé', itemId: null }] }]);
	});

	test('links a line to the item that bears its name before the one the model gives', async ({ assert }) => {
		const { ada, household, householdId } = await kitchen();
		const updateItem = await app.container.make(UpdateShoppingItem);
		const receiptQuery = await app.container.make(ReceiptQuery);
		const items = await db.selectFrom('shopping_items').select(['id', 'name']).execute();
		const [milk, detergent] = ['Lait', 'Lessive'].map((name) => items.find((item) => item.name === name)?.id ?? '');
		await updateItem.execute(ada, { householdId, id: detergent, taken: { quantity: 1, unit: 'piece' } });
		const line = { ...CHICKEN_LINE, product: null, basketItem: 'Lessive' };

		const lines = [
			{ ...line, name: 'Lait' },
			{ ...line, name: 'Savon' },
		];

		fakeReceiptReader(ok({ ...RECEIPT, boughtOn: today(ada.timeZone), lines }));
		const readReceipt = await app.container.make(ReadReceipt);
		const reading = await readReceipt.execute(ada, { householdId, files: FILES });

		const receipt = await receiptQuery.execute(ada, household, valueOf(reading).id);

		assert.deepEqual(
			receipt?.lines.map(({ itemId }) => itemId),
			[milk, detergent],
		);
	});

	test('offers three products at most under a text that stands for several, those of the list first', async ({
		assert,
	}) => {
		const { ada, household, householdId } = await kitchen();
		const storeReceipt = await app.container.make(StoreReceipt);
		const addItems = await app.container.make(AddShoppingItems);
		const updateItem = await app.container.make(UpdateShoppingItem);
		const receiptQuery = await app.container.make(ReceiptQuery);
		const { text } = sauceReceipt([115]).lines[0];
		const names = ['Sauce basilic', 'Sauce arrabbiata', 'Sauce basquaise', 'Sauce pesto', 'Sauce ricotta'];

		const stored = await storeReceipt.execute(ada, {
			householdId,
			shop: { name: 'Aldi', town: 'Gimont' },
			boughtOn: '2026-11-01',
			total: null,
			lines: names.map((name) => ({ ...BOUGHT_CHICKEN, text, name, category: 'condiments', state: 'dry' })),
		});

		await addItems.execute(ada, {
			householdId,
			items: [{ name: 'Sauce basilic' }, { name: 'Sauce arrabbiata' }, { name: 'Sauce basquaise' }],
		});

		const items = await db.selectFrom('shopping_items').select(['id', 'name']).execute();
		const idOf = (name: string) => items.find((item) => item.name === name)?.id ?? '';
		const taken = { quantity: 400, unit: 'mL', container: 'jar', size: 400 } as const;
		await updateItem.execute(ada, { householdId, id: idOf('Sauce basquaise'), taken });
		await updateItem.execute(ada, { householdId, id: idOf('Sauce basilic'), taken });
		fakeReceiptReader(ok({ ...sauceReceipt([115]), boughtOn: today(ada.timeZone) }));
		const readReceipt = await app.container.make(ReadReceipt);
		const reading = await readReceipt.execute(ada, { householdId, files: FILES });

		const receipt = await receiptQuery.execute(ada, household, valueOf(reading).id);

		assert.isTrue(stored.ok);
		assert.deepEqual(
			receipt?.lines[0].choices.map(({ name, itemId }) => [name, itemId]),
			['Sauce basquaise', 'Sauce basilic', 'Sauce arrabbiata'].map((name) => [name, idOf(name)]),
		);
	});

	test('stores in the pantry the lines a member chose, food or not', async ({ assert }) => {
		const { ada, household, householdId } = await kitchen();
		const storeReceipt = await app.container.make(StoreReceipt);
		const pantryProducts = await app.container.make(PantryProductsQuery);

		const stored = await storeReceipt.execute(ada, {
			householdId,
			shop: null,
			boughtOn: today(ada.timeZone),
			total: null,
			lines: [
				{ ...BOUGHT_CHICKEN, name: 'Dinde', isStocked: false },
				{ ...DETERGENT, isStocked: true },
			],
		});

		const products = await pantryProducts.execute(ada, household);
		const { listed } = await stockAndList();
		assert.equal(valueOf(stored).storedCount, 1);
		assert.deepEqual(
			products?.map(({ name }) => name),
			['Lessive', 'Poulet'],
		);
		assert.deepEqual(listed, ['Lait', 'Poulet']);
	});

	test('stores afterwards, once, what is no food', async ({ assert }) => {
		const { ada, bob, household, householdId } = await kitchen();
		const eve = await createUser('eve@example.com');
		const storeReceipt = await app.container.make(StoreReceipt);
		const storeTripItem = await app.container.make(StoreTripItem);
		const shoppingTrip = await app.container.make(ShoppingTripQuery);
		const pantryProducts = await app.container.make(PantryProductsQuery);

		const trip = await storeReceipt.execute(ada, {
			householdId,
			shop: null,
			boughtOn: '2026-10-05',
			total: null,
			lines: [DETERGENT, { ...BOUGHT_CHICKEN, name: 'Dinde', isStocked: false }],
		});

		const { tripId } = valueOf(trip);

		const itemsOf = async () => (await shoppingTrip.execute(ada, household, tripId))?.items ?? [];
		const [detergent, turkey] = await itemsOf();
		const input = { householdId, tripId, name: 'Lessive liquide', amount: DETERGENT.amount };

		const byStranger = await storeTripItem.execute(eve, { ...input, itemId: detergent.id });
		const food = await storeTripItem.execute(bob, { ...input, itemId: turkey.id });
		const stored = await storeTripItem.execute(bob, { ...input, itemId: detergent.id });
		const again = await storeTripItem.execute(bob, { ...input, itemId: detergent.id });

		const after = await itemsOf();
		const products = await pantryProducts.execute(ada, household);
		assert.deepEqual(byStranger, { ok: false, error: { type: 'household_not_found' } });
		assert.deepEqual(food, { ok: false, error: { type: 'shopping_trip_not_found' } });
		assert.isTrue(stored.ok);
		assert.deepEqual(again, food);
		assert.deepEqual([detergent.storage, turkey.storage, after[0].storage], ['left_out', null, 'in_stock']);
		assert.containsSubset(products, [{ name: 'Lessive liquide', category: 'household', quantity: 1 }]);
	});

	test('refuses the day of a receipt when it is {boughtOn}')
		.with([{ boughtOn: '2999-01-01' }, { boughtOn: '0026-12-17' }])
		.run(async ({ assert }, { boughtOn }) => {
			const { ada, householdId } = await kitchen();
			const storeReceipt = await app.container.make(StoreReceipt);

			const refused = await storeReceipt.execute(ada, {
				householdId,
				shop: null,
				boughtOn,
				total: null,
				lines: [DETERGENT],
			});

			assert.deepEqual(refused, { ok: false, error: { type: 'invalid_purchase_date' } });
		});

	test('refuses a receipt already stored, read again or sent by an assistant', async ({ assert }) => {
		const { ada, bob, householdId } = await kitchen();
		const storeReceipt = await app.container.make(StoreReceipt);

		const receipt = {
			householdId,
			shop: { name: 'Lidl', town: null },
			boughtOn: '2026-12-17',
			total: null,
		};

		await storeReceipt.execute(ada, { ...receipt, lines: [BOUGHT_CHICKEN] });
		const before = await stockAndList();
		fakeReceiptReader(ok(RECEIPT));
		const readReceipt = await app.container.make(ReadReceipt);

		const again = await storeReceipt.execute(bob, {
			...receipt,
			shop: { name: 'LIDL', town: 'Toulouse' },
			total: 899,
			lines: [BOUGHT_CHICKEN],
		});

		const readAgain = await readReceipt.execute(bob, { householdId, files: FILES });

		const nextDay = await storeReceipt.execute(bob, {
			...receipt,
			boughtOn: '2026-12-18',
			lines: [{ ...BOUGHT_CHICKEN, isStocked: false }],
		});

		const after = await stockAndList();
		assert.deepEqual(again, { ok: false, error: { type: 'receipt_already_stored' } });
		assert.deepEqual(readAgain, { ok: false, error: { type: 'receipt_already_stored' } });
		assert.isTrue(nextDay.ok);
		assert.deepEqual(after, before);
	});

	test('reads a line again as a member last stored it, in the same chain only', async ({ assert }) => {
		const { ada, bob, household, householdId, chickenId } = await kitchen();
		const storeReceipt = await app.container.make(StoreReceipt);
		const receipts = await app.container.make(ReceiptsToCheckQuery);
		const line = { ...CHICKEN_LINE, text: 'BOUTEILLE PET 75CL', product: null, name: 'Bouteille', isSure: false };
		const lines = [line, { ...line, text: 'PLT PAC' }, { ...line, text: 'INCONNU' }];
		const receipt = { householdId, total: null };

		await storeReceipt.execute(ada, {
			...receipt,
			shop: { name: 'Lidl', town: 'Toulouse' },
			boughtOn: '2026-11-01',
			lines: [
				{ ...DETERGENT, text: 'bouteille pet 75cl' },
				{ ...BOUGHT_CHICKEN, text: 'PLT PAC', productId: chickenId },
			],
		});

		await storeReceipt.execute(ada, {
			...receipt,
			shop: { name: 'Super U', town: null },
			boughtOn: '2026-11-02',
			lines: [{ ...BOUGHT_CHICKEN, text: 'INCONNU' }],
		});

		const reader = fakeReceiptReader(ok({ ...RECEIPT, lines }));
		const readReceipt = await app.container.make(ReadReceipt);
		await readReceipt.execute(bob, { householdId, files: FILES });

		const toCheck = await receipts.execute(bob, household);
		assert.deepEqual(reader.known.shops, [
			{ name: 'Super U', town: null },
			{ name: 'Lidl', town: 'Toulouse' },
		]);
		assert.containsSubset(toCheck?.[0].lines[0], {
			name: 'Lessive',
			category: 'household',
			isFood: false,
			isSure: true,
		});
		assert.containsSubset(toCheck?.[0].lines[1], { name: 'Poulet', productId: chickenId, isSure: true });
		assert.containsSubset(toCheck?.[0].lines[2], { name: 'Bouteille', productId: null, isSure: false });
	});

	test('settles the currency of the household, whatever language its members read', async ({ assert }) => {
		const { ada, household, householdId } = await kitchen();
		const storeReceipt = await app.container.make(StoreReceipt);

		const receipt = {
			householdId,
			shop: { name: 'Lidl', town: null },
			boughtOn: '2026-12-17',
			total: 899,
		};

		await storeReceipt.execute(ada, { ...receipt, lines: [BOUGHT_CHICKEN] });
		const settings = await db.selectFrom('inventory_settings').selectAll().execute();

		assert.deepEqual(settings, [
			{ household_id: household.toString(), tracks_expiry: true, tracks_prices: true, currency: 'EUR' },
		]);
	});

	test('answers a stranger as if the household did not exist, and changes nothing', async ({ assert }) => {
		const { ada, household, householdId } = await kitchen();
		const eve = await createUser('eve@example.com');
		const id = await addReading(ada, household);
		fakeReceiptReader(ok(RECEIPT));
		const readReceipt = await app.container.make(ReadReceipt);
		const storeReceipt = await app.container.make(StoreReceipt);
		const discard = await app.container.make(DiscardReceipt);
		const receipts = await app.container.make(ReceiptsToCheckQuery);
		const before = await stockAndList();

		const refusals = [
			await readReceipt.execute(eve, { householdId, files: FILES }),
			await discard.execute(eve, { householdId, id }),
			await storeReceipt.execute(eve, {
				householdId,
				readingId: id,
				shop: null,
				boughtOn: '2026-12-17',
				total: null,
				lines: [BOUGHT_CHICKEN],
			}),
		];

		const reads = await receipts.execute(eve, household);
		const after = await stockAndList();
		const readings = await db.selectFrom('receipt_readings').select('content').execute();

		for (const refusal of refusals) {
			assert.deepEqual(refusal, { ok: false, error: { type: 'household_not_found' } });
		}

		assert.isNull(reads);
		assert.deepEqual(after, before);
		assert.lengthOf(readings, 1);
		assert.isNotNull(readings[0].content);
	});
});
