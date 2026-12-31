import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { today } from '#core/dates';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import { StoreReceipt } from '#inventory/actions/store_receipt';
import { UpdateInventorySettings } from '#inventory/actions/update_inventory_settings';
import { dealIn, priceBook, type PricedPurchase } from '#inventory/domain/price';
import { PriceBookQuery } from '#inventory/queries/price_book_query';
import { PriceHistoryQuery } from '#inventory/queries/price_history_query';
import { PurchasedProductsQuery } from '#inventory/queries/purchased_products_query';
import { ShoppingPricesQuery } from '#inventory/queries/shopping_prices_query';
import { ShoppingTripQuery } from '#inventory/queries/shopping_trip_query';
import { RecipeCostQuery } from '#recipes/queries/recipe_cost_query';
import { inDays } from '#tests/helpers/dates';
import { ownHousehold } from '#tests/helpers/households';
import { valueOf } from '#tests/helpers/results';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';
import type { Amount } from '#inventory/domain/amount';

const KILOGRAM: Amount = { quantity: 1000, unit: 'g', container: 'packet', size: 1000 };

const TODAY = '2026-12-30';

const CARREFOUR = { name: 'Carrefour', town: 'Auch' };

const LIDL = { name: 'Lidl', town: 'Auch' };

const CHICKEN = { id: 'chicken', name: 'Poulet' };

function purchase(tripId: string, price: number, changes: Partial<PricedPurchase> = {}): PricedPurchase {
	return {
		tripId,
		boughtOn: '2026-12-30',
		shop: CARREFOUR,
		ingredientId: 'chicken',
		name: 'Poulet',
		category: 'meat',
		amount: KILOGRAM,
		price,
		...changes,
	};
}

test.group('Prices', () => {
	test('compares packs of different sizes, by the kilogram', ({ assert }) => {
		const half = { ...KILOGRAM, quantity: 500, size: 500 };
		const book = priceBook([purchase('b', 990), purchase('a', 445, { amount: half, shop: LIDL })], 'EUR', TODAY);

		const history = book.historyOf(CHICKEN);

		assert.equal(history?.cents, 990);
		assert.equal(history?.change, 100);
		assert.containsSubset(history?.shops, [
			{ shop: LIDL, cents: 890, isCheapest: true },
			{ shop: CARREFOUR, cents: 990, isCheapest: false },
		]);
	});

	test('takes two lines of a receipt for one purchase', ({ assert }) => {
		const book = priceBook([purchase('a', 1000), purchase('a', 800)], 'EUR', TODAY);

		const history = book.historyOf(CHICKEN);

		assert.lengthOf(history?.purchases ?? [], 1);
		assert.equal(history?.cents, 900);
		assert.equal(history?.purchases[0].price, 1800);
		assert.isNull(history?.change);
	});

	test('never compares a kilogram with a jar', ({ assert }) => {
		const jar: Amount = { quantity: 1, unit: 'piece', container: 'jar', size: null };
		const book = priceBook([purchase('b', 990), purchase('a', 200, { amount: jar })], 'EUR', TODAY);

		assert.lengthOf(book.historyOf(CHICKEN)?.purchases ?? [], 1);
	});

	test('finds what was bought before the product joined the pantry, but not its namesake', ({ assert }) => {
		const book = priceBook(
			[purchase('c', 990), purchase('b', 700, { ingredientId: 'frozen' }), purchase('a', 900, { ingredientId: null })],
			'EUR',
			TODAY,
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
			assert.equal(priceBook([purchase('a', 990)], 'EUR', TODAY).costOf(CHICKEN, amount), cost);
		});

	test('never prices a jar from a packet', ({ assert }) => {
		const packs = (container: 'jar' | 'packet'): Amount => ({ quantity: 2, unit: 'piece', container, size: null });
		const book = priceBook([purchase('a', 400, { amount: packs('packet') })], 'EUR', TODAY);

		assert.equal(book.costOf(CHICKEN, packs('packet')), 400);
		assert.isNull(book.costOf(CHICKEN, packs('jar')));
	});

	test('takes a lone loose piece for an unknown count', ({ assert }) => {
		const loose = (quantity: number): Amount => ({ quantity, unit: 'piece', container: null, size: null });
		const bunch = purchase('b', 199, { amount: loose(1) });
		const counted = purchase('a', 245, { amount: loose(5) });

		assert.isNull(priceBook([bunch], 'EUR', TODAY).costOf(CHICKEN, loose(5)));
		assert.equal(priceBook([bunch, counted], 'EUR', TODAY).costOf(CHICKEN, loose(4)), 196);
		assert.isNull(priceBook([bunch, counted], 'EUR', TODAY).riseOf(CHICKEN, 'b'));
	});

	test('forgets the shops of more than a year ago, and keeps one name for each', ({ assert }) => {
		const book = priceBook(
			[
				purchase('c', 990, { shop: { name: 'LIDL', town: 'AUCH' } }),
				purchase('b', 900, { shop: LIDL, boughtOn: '2026-11-01' }),
				purchase('a', 500, { boughtOn: '2025-12-29' }),
			],
			'EUR',
			TODAY,
		);

		assert.deepEqual(book.shops, [{ name: 'LIDL', town: 'AUCH' }]);
		assert.deepEqual(
			book.historyOf(CHICKEN)?.shops.map(({ shop, cents }) => [shop.name, cents]),
			[['LIDL', 990]],
		);
		assert.lengthOf(book.historyOf(CHICKEN)?.purchases ?? [], 3);
	});

	test('takes two shops of a chain for two shops, in the comparison and for a rise', ({ assert }) => {
		const elsewhere = { ...CARREFOUR, town: 'Toulouse Purpan' };

		const book = priceBook(
			[purchase('b', 990), purchase('a', 800, { shop: elsewhere, boughtOn: '2026-11-19' })],
			'EUR',
			TODAY,
		);

		assert.deepEqual(book.shops, [CARREFOUR, elsewhere]);
		assert.containsSubset(book.historyOf(CHICKEN)?.shops, [
			{ shop: elsewhere, cents: 800, isCheapest: true },
			{ shop: CARREFOUR, cents: 990, isCheapest: false },
		]);
		assert.isNull(book.riseOf(CHICKEN, 'b'));
	});

	test('takes {next} beside 1000 for a deal: {isDeal}')
		.with([
			{ next: 1100, isDeal: true },
			{ next: 1090, isDeal: false },
		])
		.run(({ assert }, { next, isDeal }) => {
			const book = priceBook([purchase('b', 1000, { shop: LIDL }), purchase('a', next)], 'EUR', TODAY);
			const shops = book.historyOf(CHICKEN)?.shops ?? [];

			assert.equal(dealIn(shops, LIDL) !== null, isDeal);
			assert.isNull(dealIn(shops, CARREFOUR));
		});

	test('tells the usual price, a low one and the extremes of the last three years', ({ assert }) => {
		const book = priceBook(
			[
				purchase('e', 850),
				purchase('d', 1000, { boughtOn: '2026-09-01' }),
				purchase('c', 1000, { boughtOn: '2026-06-01' }),
				purchase('b', 1400, { boughtOn: '2024-06-01' }),
				purchase('a', 100, { boughtOn: '2023-01-01' }),
			],
			'EUR',
			TODAY,
		);

		const history = book.historyOf(CHICKEN);

		assert.equal(history?.usualCents, 1000);
		assert.isTrue(history?.isLow);
		assert.deepEqual(history?.extremes, {
			lowest: { boughtOn: '2026-12-30', cents: 850 },
			highest: { boughtOn: '2024-06-01', cents: 1400 },
		});
		assert.lengthOf(history?.curve ?? [], 4);
		assert.isNull(history?.season);
	});

	test('finds the season of a {category} across the new year: {isKnown}')
		.with([
			{ category: 'fruits', isKnown: true },
			{ category: 'meat', isKnown: false },
		] as const)
		.run(({ assert }, { category, isKnown }) => {
			const cheapMonths = ['11', '12', '01', '02'];

			const purchases = ['2026', '2025'].flatMap((year) =>
				['12', '11', '09', '07', '05', '03', '02', '01'].map((month) =>
					purchase(`${year}-${month}`, cheapMonths.includes(month) ? 200 : 400, {
						boughtOn: `${year}-${month}-10`,
						category,
					}),
				),
			);

			const season = priceBook(purchases, 'EUR', TODAY).historyOf(CHICKEN)?.season;

			assert.deepEqual(season?.best, isKnown ? { from: 11, to: 2, isNow: true } : undefined);
		});

	test('tells what the prices did over a year, each product at its average price', ({ assert }) => {
		const rice = { ingredientId: null, name: 'Riz' };

		const book = priceBook(
			[
				purchase('e', 1200),
				purchase('d', 1000, { boughtOn: '2026-02-01' }),
				purchase('c', 160, { ...rice, boughtOn: '2026-03-01' }),
				purchase('b', 200, { ...rice, boughtOn: '2025-03-01' }),
				purchase('a', 1000, { boughtOn: '2025-02-01' }),
			],
			'EUR',
			TODAY,
		);

		const year = book.yearOf(2026);

		assert.equal(year.effect, 160);
		assert.equal(year.comparedCount, 2);
		assert.containsSubset(year.rises, [{ name: 'Poulet', cents: 1100, previousCents: 1000, percent: 10 }]);
		assert.containsSubset(year.falls, [{ name: 'Riz', cents: 160, previousCents: 200, percent: -20 }]);
		assert.deepEqual(
			year.dearest.map(({ name, paid }) => [name, paid]),
			[
				['Poulet', 2200],
				['Riz', 160],
			],
		);
	});

	test('compares the prices of a year not over yet up to the same day', ({ assert }) => {
		const purchases = [
			purchase('c', 400, { boughtOn: '2026-02-10' }),
			purchase('b', 200, { boughtOn: '2025-07-10' }),
			purchase('a', 400, { boughtOn: '2025-02-10' }),
		];

		assert.lengthOf(priceBook(purchases, 'EUR', '2026-02-20').yearOf(2026).rises, 0);
		assert.equal(priceBook(purchases, 'EUR', '2027-01-01').yearOf(2026).rises[0].percent, 33);
	});

	test('points out a rise in the same shop only', ({ assert }) => {
		const before = purchase('a', 800, { boughtOn: '2026-11-19' });
		const book = priceBook([purchase('c', 990), purchase('b', 500, { shop: LIDL }), before], 'EUR', TODAY);
		const slight = priceBook([purchase('b', 850), before], 'EUR', TODAY);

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

interface ReceiptOptions {
	name?: string;
	shop?: string;
	productId?: string;
	lineCount?: number;
}

async function storeReceipt(
	user: User,
	boughtOn: string,
	price: number,
	{ name = 'Poulet', shop = 'Lidl', productId, lineCount = 1 }: ReceiptOptions = {},
) {
	const action = await app.container.make(StoreReceipt);
	const householdId = await ownHousehold(user);

	const stored = await action.execute(user, {
		householdId: householdId.toString(),
		shop: { name: shop, town: null },
		boughtOn,
		total: price,
		lines: Array.from({ length: lineCount }, () => ({
			name,
			productId,
			category: 'meat' as const,
			state: 'fresh' as const,
			isFood: true,
			isStocked: false,
			amount: KILOGRAM,
			price,
		})),
	});

	return valueOf(stored).tripId;
}

test.group('Prices of a household', (group) => {
	group.each.setup(() => resetState());

	test('compares the last receipt of a listed product with the one before', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const household = await ownHousehold(ada);
		const addItems = await app.container.make(AddShoppingItems);
		const shoppingPrices = await app.container.make(ShoppingPricesQuery);
		const shoppingTrip = await app.container.make(ShoppingTripQuery);
		await storeReceipt(ada, inDays(-40), 800);
		const lastTrip = await storeReceipt(ada, inDays(-10), 1000);

		await addItems.execute(ada, {
			householdId: household.toString(),
			items: [{ name: 'Poulet', amount: { quantity: 500, unit: 'g' } }, { name: 'Lait' }],
		});

		const prices = await shoppingPrices.execute(ada, household);
		const trip = await shoppingTrip.execute(ada, household, lastTrip);

		assert.containsSubset(prices?.items, [{ unit: 'g', shops: [{ shop: { name: 'Lidl' }, cents: 1000 }] }]);
		assert.equal(trip?.items[0].rise?.percent, 25);
	});

	test('lists every product bought, the most often first, with what its price did', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const household = await ownHousehold(ada);
		const purchasedProducts = await app.container.make(PurchasedProductsQuery);
		const updateSettings = await app.container.make(UpdateInventorySettings);
		await storeReceipt(ada, inDays(-40), 800, { name: 'Bières blondes' });
		await storeReceipt(ada, inDays(-20), 1000, { name: 'Bière blonde' });
		await storeReceipt(ada, inDays(-10), 500, { name: 'Farine' });

		const products = await purchasedProducts.execute(ada, household);
		await updateSettings.execute(ada, { householdId: household.toString(), tracksPrices: false });
		const unpriced = await purchasedProducts.execute(ada, household);

		assert.deepEqual(
			products?.map(({ name, purchaseCount, price }) => [name, purchaseCount, price?.cents, price?.percent]),
			[
				['Bière blonde', 2, 1000, 25],
				['Farine', 1, 500, null],
			],
		);
		assert.deepEqual(
			unpriced?.map(({ name, price }) => [name, price]),
			[
				['Bière blonde', null],
				['Farine', null],
			],
		);
	});

	test('joins the purchases from before a product was in the pantry, a receipt counting once', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const household = await ownHousehold(ada);
		const purchasedProducts = await app.container.make(PurchasedProductsQuery);
		const addIngredient = await app.container.make(AddIngredient);
		await storeReceipt(ada, inDays(-20), 200, { name: 'Farine' });

		const added = await addIngredient.execute(ada, {
			householdId: household.toString(),
			name: 'Farine',
			quantity: 1000,
			unit: 'g',
			category: 'starches',
			state: 'dry',
		});

		const productId = valueOf(added).id;
		await storeReceipt(ada, inDays(-10), 300, { name: 'Farine', productId, lineCount: 2 });

		const products = await purchasedProducts.execute(ada, household);

		assert.lengthOf(products ?? [], 1);
		assert.containsSubset(products, [
			{ ingredientId: productId, purchaseCount: 2, price: { cents: 300, percent: 50 } },
		]);
	});

	test('tells which lines of a trip lead to a price history, and to which product', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const household = await ownHousehold(ada);
		const addIngredient = await app.container.make(AddIngredient);
		const shoppingTrip = await app.container.make(ShoppingTripQuery);
		const updateSettings = await app.container.make(UpdateInventorySettings);

		const added = await addIngredient.execute(ada, {
			householdId: household.toString(),
			name: 'Farine',
			quantity: 1000,
			unit: 'g',
			category: 'starches',
			state: 'dry',
		});

		const productId = valueOf(added).id;
		const tripId = await storeReceipt(ada, inDays(-10), 300, { name: 'Farine', productId });

		const tracked = await shoppingTrip.execute(ada, household, tripId);
		await updateSettings.execute(ada, { householdId: household.toString(), tracksPrices: false });
		const untracked = await shoppingTrip.execute(ada, household, tripId);

		assert.containsSubset(tracked?.items, [{ ingredientId: productId, hasPriceHistory: true }]);
		assert.containsSubset(untracked?.items, [{ ingredientId: productId, hasPriceHistory: false }]);
	});

	test('sorts the list by shop, with what to gain elsewhere and the deals nobody asked for', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const household = await ownHousehold(ada);
		const householdId = household.toString();
		const addItems = await app.container.make(AddShoppingItems);
		const addIngredient = await app.container.make(AddIngredient);
		const shoppingPrices = await app.container.make(ShoppingPricesQuery);
		const day = today(ada.timeZone);
		await storeReceipt(ada, day, 1000, { name: 'Poulet', shop: 'Super U' });
		await storeReceipt(ada, day, 1200, { name: 'Poulet', shop: 'Lidl' });
		await storeReceipt(ada, day, 200, { name: 'Riz basmati', shop: 'Lidl' });
		await storeReceipt(ada, day, 300, { name: 'Riz basmati', shop: 'Super U' });
		await storeReceipt(ada, day, 500, { name: 'Farine', shop: 'Super U' });

		await addIngredient.execute(ada, {
			householdId,
			name: 'Riz basmati',
			quantity: 1500,
			unit: 'g',
			category: 'starches',
			state: 'dry',
		});

		const listed = await addItems.execute(ada, {
			householdId,
			items: [{ name: 'Poulet', amount: { quantity: 500, unit: 'g' } }, { name: 'Farine' }, { name: 'Lait' }],
		});

		const chicken = valueOf(listed).added[0].id;
		const prices = await shoppingPrices.execute(ada, household);
		const lidl = prices?.shops.find(({ shop }) => shop.name === 'Lidl');
		const superU = prices?.shops.find(({ shop }) => shop.name === 'Super U');

		assert.containsSubset(lidl, { bestItemIds: [], elsewhereItemIds: [chicken], gain: 100 });
		assert.containsSubset(lidl?.deals, [
			{
				name: 'Riz basmati',
				cents: 200,
				stock: { quantity: 1500, unit: 'g' },
				next: { shop: { name: 'Super U' }, cents: 300 },
			},
		]);
		assert.containsSubset(superU, { bestItemIds: [chicken], elsewhereItemIds: [], gain: 0 });
		assert.lengthOf(superU?.deals ?? [], 0);
	});

	test('offers no shop to choose while only one is known', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const household = await ownHousehold(ada);
		const shoppingPrices = await app.container.make(ShoppingPricesQuery);
		await storeReceipt(ada, today(ada.timeZone), 1000);

		const prices = await shoppingPrices.execute(ada, household);

		assert.deepEqual(prices?.shops, []);
	});

	test('tells what a recipe costs once half of it has a price, a product only suggested having none', async ({
		assert,
	}) => {
		const ada = await createUser('ada@example.com');
		const household = await ownHousehold(ada);
		const recipeCost = await app.container.make(RecipeCostQuery);
		const addIngredient = await app.container.make(AddIngredient);
		await storeReceipt(ada, '2026-12-17', 1000);
		await storeReceipt(ada, '2026-12-18', 300, { name: 'Riz basmati' });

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
