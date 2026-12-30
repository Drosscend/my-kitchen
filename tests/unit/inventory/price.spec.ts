import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import { StoreReceipt } from '#inventory/actions/store_receipt';
import { UpdateInventorySettings } from '#inventory/actions/update_inventory_settings';
import { priceBook, type PricedPurchase } from '#inventory/domain/price';
import { PriceBookQuery } from '#inventory/queries/price_book_query';
import { PriceHistoryQuery } from '#inventory/queries/price_history_query';
import { ShoppingPricesQuery } from '#inventory/queries/shopping_prices_query';
import { ShoppingTripQuery } from '#inventory/queries/shopping_trip_query';
import { RecipeCostQuery } from '#recipes/queries/recipe_cost_query';
import { ownHousehold } from '#tests/helpers/households';
import { valueOf } from '#tests/helpers/results';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';
import type { Amount } from '#inventory/domain/amount';

const KILOGRAM: Amount = { quantity: 1000, unit: 'g', container: 'packet', size: 1000 };

const CHICKEN = { id: 'chicken', name: 'Poulet' };

function purchase(tripId: string, price: number, changes: Partial<PricedPurchase> = {}): PricedPurchase {
	return {
		tripId,
		boughtOn: '2026-12-30',
		shop: 'Carrefour',
		ingredientId: 'chicken',
		name: 'Poulet',
		amount: KILOGRAM,
		price,
		...changes,
	};
}

test.group('Prices', () => {
	test('compares packs of different sizes, by the kilogram', ({ assert }) => {
		const half = { ...KILOGRAM, quantity: 500, size: 500 };
		const book = priceBook([purchase('b', 990), purchase('a', 445, { amount: half, shop: 'Lidl' })], 'EUR');

		const history = book.historyOf(CHICKEN);

		assert.equal(history?.cents, 990);
		assert.equal(history?.change, 100);
		assert.containsSubset(history?.shops, [
			{ shop: 'Lidl', cents: 890, isCheapest: true },
			{ shop: 'Carrefour', cents: 990, isCheapest: false },
		]);
	});

	test('takes two lines of a receipt for one purchase', ({ assert }) => {
		const book = priceBook([purchase('a', 1000), purchase('a', 800)], 'EUR');

		const history = book.historyOf(CHICKEN);

		assert.lengthOf(history?.purchases ?? [], 1);
		assert.equal(history?.cents, 900);
		assert.equal(history?.purchases[0].price, 1800);
		assert.isNull(history?.change);
	});

	test('never compares a kilogram with a jar', ({ assert }) => {
		const jar: Amount = { quantity: 1, unit: 'piece', container: 'jar', size: null };
		const book = priceBook([purchase('b', 990), purchase('a', 200, { amount: jar })], 'EUR');

		assert.lengthOf(book.historyOf(CHICKEN)?.purchases ?? [], 1);
	});

	test('finds what was bought before the product joined the pantry, but not its namesake', ({ assert }) => {
		const book = priceBook(
			[purchase('c', 990), purchase('b', 700, { ingredientId: 'frozen' }), purchase('a', 900, { ingredientId: null })],
			'EUR',
		);

		assert.deepEqual(
			book.historyOf(CHICKEN)?.purchases.map(({ tripId }) => tripId),
			['c', 'a'],
		);
	});

	test('tells what an amount costs, when something links the units')
		.with([
			{ amount: { quantity: 500, unit: 'g', container: null, size: null } as const, cost: 495 },
			{ amount: { quantity: 2, unit: 'piece', container: 'packet', size: null } as const, cost: 1980 },
			{ amount: { quantity: 2, unit: 'piece', container: null, size: null } as const, cost: null },
		])
		.run(({ assert }, { amount, cost }) => {
			assert.equal(priceBook([purchase('a', 990)], 'EUR').costOf(CHICKEN, amount), cost);
		});

	test('never prices a jar from a packet', ({ assert }) => {
		const packs = (container: 'jar' | 'packet'): Amount => ({ quantity: 2, unit: 'piece', container, size: null });
		const book = priceBook([purchase('a', 400, { amount: packs('packet') })], 'EUR');

		assert.equal(book.costOf(CHICKEN, packs('packet')), 400);
		assert.isNull(book.costOf(CHICKEN, packs('jar')));
	});

	test('takes a lone loose piece for an unknown count', ({ assert }) => {
		const loose = (quantity: number): Amount => ({ quantity, unit: 'piece', container: null, size: null });
		const bunch = purchase('b', 199, { amount: loose(1) });
		const counted = purchase('a', 245, { amount: loose(5) });

		assert.isNull(priceBook([bunch], 'EUR').costOf(CHICKEN, loose(5)));
		assert.equal(priceBook([bunch, counted], 'EUR').costOf(CHICKEN, loose(4)), 196);
		assert.isNull(priceBook([bunch, counted], 'EUR').riseOf(CHICKEN, 'b'));
	});

	test('points out a rise in the same shop only', ({ assert }) => {
		const before = purchase('a', 800, { boughtOn: '2026-11-19' });
		const book = priceBook([purchase('c', 990), purchase('b', 500, { shop: 'Lidl' }), before], 'EUR');
		const slight = priceBook([purchase('b', 850), before], 'EUR');

		assert.deepEqual(book.riseOf(CHICKEN, 'c'), {
			cents: 990,
			previousCents: 800,
			previousOn: '2026-11-19',
			percent: 24,
		});
		assert.isNull(book.riseOf(CHICKEN, 'b'));
		assert.isNull(slight.riseOf(CHICKEN, 'b'));
	});
});

async function storeReceipt(user: User, boughtOn: string, price: number, name = 'Poulet') {
	const action = await app.container.make(StoreReceipt);
	const householdId = await ownHousehold(user);

	const stored = await action.execute(user, {
		householdId: householdId.toString(),
		shop: 'Lidl',
		boughtOn,
		total: price,
		isStocked: false,
		lines: [{ name, category: 'meat', state: 'fresh', isFood: true, amount: KILOGRAM, price }],
	});

	return valueOf(stored).tripId;
}

test.group('Prices of a household', (group) => {
	group.each.setup(() => resetState());

	test('estimates the list from the last receipt, and says what it leaves out', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const household = await ownHousehold(ada);
		const addItems = await app.container.make(AddShoppingItems);
		const shoppingPrices = await app.container.make(ShoppingPricesQuery);
		const shoppingTrip = await app.container.make(ShoppingTripQuery);
		await storeReceipt(ada, '2026-11-19', 800);
		const lastTrip = await storeReceipt(ada, '2026-12-17', 1000);

		await addItems.execute(ada, {
			householdId: household.toString(),
			items: [{ name: 'Poulet', amount: { quantity: 500, unit: 'g' } }, { name: 'Lait' }],
		});

		const prices = await shoppingPrices.execute(ada, household);
		const trip = await shoppingTrip.execute(ada, household, lastTrip);

		assert.deepEqual(prices?.estimate, { cents: 500, currency: 'EUR', pricedCount: 1, isPartial: true });
		assert.containsSubset(prices?.items, [{ unit: 'g', shops: [{ shop: 'Lidl', cents: 1000 }] }]);
		assert.equal(trip?.items[0].rise?.percent, 25);
	});

	test('tells what a recipe costs once half of it has a price, a product only suggested having none', async ({
		assert,
	}) => {
		const ada = await createUser('ada@example.com');
		const household = await ownHousehold(ada);
		const recipeCost = await app.container.make(RecipeCostQuery);
		const addIngredient = await app.container.make(AddIngredient);
		await storeReceipt(ada, '2026-12-17', 1000);
		await storeReceipt(ada, '2026-12-18', 300, 'Riz basmati');

		await addIngredient.execute(ada, {
			householdId: household.toString(),
			name: 'Riz basmati',
			quantity: 1000,
			unit: 'g',
			category: 'starches',
			state: 'dry',
		});

		const chicken = { ref: 'chicken', name: 'Poulet', amount: 500, unit: 'g', ingredientId: null };
		const rice = { ref: 'rice', name: 'Riz', amount: 200, unit: 'g', ingredientId: null };
		const salt = { ref: 'salt', name: 'Sel', amount: 1, unit: 'pincée', ingredientId: null };
		const water = { ref: 'water', name: 'Eau', amount: 1, unit: 'L', ingredientId: null };
		const onion = { ref: 'onion', name: 'Oignon', amount: 1, unit: null, ingredientId: null };

		const cost = await recipeCost.execute(ada, household, {
			baseServings: 4,
			ingredients: [chicken, rice, salt, water],
		});

		const tooLittle = await recipeCost.execute(ada, household, {
			baseServings: 4,
			ingredients: [chicken, rice, onion],
		});

		assert.containsSubset(cost, { total: 500, perServing: 125, isPartial: true, uncounted: ['Riz', 'Sel'] });
		assert.isNull(tooLittle);
	});

	test('shows no price to a stranger, nor once the household follows none', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const eve = await createUser('eve@example.com');
		const household = await ownHousehold(ada);
		const history = await app.container.make(PriceHistoryQuery);
		const book = await app.container.make(PriceBookQuery);
		const shoppingPrices = await app.container.make(ShoppingPricesQuery);
		const updateSettings = await app.container.make(UpdateInventorySettings);
		await storeReceipt(ada, '2026-12-17', 1000);

		const known = await history.execute(ada, household, { name: 'poulets' });

		const reads = [
			await history.execute(eve, household, { name: 'Poulet' }),
			await book.execute(eve, household),
			await shoppingPrices.execute(eve, household),
		];

		await updateSettings.execute(ada, { householdId: household.toString(), tracksPrices: false });
		const untracked = await history.execute(ada, household, { name: 'Poulet' });

		assert.equal(known?.cents, 1000);
		assert.deepEqual(reads, [null, null, null]);
		assert.isNull(untracked);
	});
});
