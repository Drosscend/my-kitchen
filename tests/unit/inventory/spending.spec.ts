import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { today } from '#core/dates';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import { RemoveIngredient } from '#inventory/actions/remove_ingredient';
import { RemoveShoppingTrip } from '#inventory/actions/remove_shopping_trip';
import { SaveTripPayment } from '#inventory/actions/save_trip_payment';
import { StorePurchases } from '#inventory/actions/store_purchases';
import { UpdateInventorySettings } from '#inventory/actions/update_inventory_settings';
import { monthlySpending, suggestedShops, yearlySpending } from '#inventory/domain/spending';
import { InventorySettingsQuery } from '#inventory/queries/inventory_settings_query';
import { MonthSpendingQuery } from '#inventory/queries/month_spending_query';
import { PurchasedProductsQuery } from '#inventory/queries/purchased_products_query';
import { ShoppingTripQuery } from '#inventory/queries/shopping_trip_query';
import { ShoppingTripsQuery } from '#inventory/queries/shopping_trips_query';
import { SuggestedShopsQuery } from '#inventory/queries/suggested_shops_query';
import { YearSpendingQuery } from '#inventory/queries/year_spending_query';
import { db } from '#shared/services/db';
import { joinHousehold, ownHousehold } from '#tests/helpers/households';
import { valueOf } from '#tests/helpers/results';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';

function trip(boughtOn: string, total: number | null, nonFoodTotal: number | null = null) {
	return { boughtOn, total, nonFoodTotal };
}

/**
 * A kilogram of chicken put away, and detergent that never reached the pantry.
 */
async function firstTrip() {
	const ada = await createUser('ada@example.com');
	const bob = await createUser('bob@example.com');
	await joinHousehold(bob, ada);
	const household = await ownHousehold(ada);
	const householdId = household.toString();
	const addItems = await app.container.make(AddShoppingItems);
	const storePurchases = await app.container.make(StorePurchases);

	const listed = await addItems.execute(ada, {
		householdId,
		items: [{ name: 'Poulet', state: 'frozen' }, { name: 'Lessive' }],
	});

	const [chicken, detergent] = valueOf(listed).added;

	const stored = await storePurchases.execute(ada, {
		householdId,
		purchases: [{ id: chicken.id, amount: { quantity: 1000, unit: 'g', container: 'packet', size: 1000 } }],
		discarded: [detergent.id],
	});

	const { tripId, ingredients } = valueOf(stored);

	return { ada, bob, household, householdId, tripId: tripId ?? '', chickenId: ingredients[0].id };
}

test.group('Monthly spending', () => {
	test('compares a month with the one before, food apart from the rest', ({ assert }) => {
		const trips = [
			trip('2026-12-30', 2995, 650),
			trip('2026-12-05', 1005),
			trip('2026-12-02', null),
			trip('2026-11-28', 5000, 1000),
		];

		const december = monthlySpending(trips, '2026-12', '2026-12');

		assert.deepEqual(december.spending, { total: 4000, food: 3350, nonFood: 650 });
		assert.deepEqual(december.change, { total: -1000, food: -650, nonFood: -350 });
		assert.lengthOf(december.trips, 3);
		assert.isNull(december.nextMonth);
		assert.deepEqual(
			december.months.map(({ month, total }) => [month, total]),
			[
				['2026-07', 0],
				['2026-08', 0],
				['2026-09', 0],
				['2026-10', 0],
				['2026-11', 5000],
				['2026-12', 4000],
			],
		);
	});

	test('compares nothing with a month that tells no price', ({ assert }) => {
		const january = monthlySpending([trip('2027-01-03', 1000), trip('2026-12-30', null)], '2027-01', '2027-01');

		assert.isNull(january.change);
		assert.equal(january.previousMonth, '2026-12');
	});

	test('ends the six months at {asked} on {last}')
		.with([
			{ asked: '2026-07', last: '2026-12' },
			{ asked: '2026-06', last: '2026-06' },
			{ asked: '2027-03', last: '2026-12' },
		])
		.run(({ assert }, { asked, last }) => {
			assert.equal(monthlySpending([], asked, '2026-12').months.at(-1)?.month, last);
		});

	test('compares a year not over yet with the one before up to the same day', ({ assert }) => {
		const trips = [
			trip('2026-05-02', 3000),
			trip('2025-09-01', 9000),
			trip('2025-05-01', 1000),
			trip('2025-01-10', 1000),
		];

		const ongoing = yearlySpending(trips, 2026, '2026-05-10');
		const over = yearlySpending(trips, 2026, '2027-01-01');

		assert.containsSubset(ongoing, { change: 1000, previousTripCount: 2, previousYear: 2025, nextYear: null });
		assert.containsSubset(over, { change: -8000, nextYear: 2027 });
		assert.equal(ongoing.months[4].total, 3000);
	});

	test('compares nothing with a year the household did not follow from its start', ({ assert }) => {
		const trips = [trip('2026-05-02', 3000), trip('2025-09-01', 9000)];

		const year = yearlySpending(trips, 2026, '2026-12-30');

		assert.isNull(year.change);
		assert.isNull(yearlySpending(trips, 2025, '2026-12-30').previousYear);
	});

	test('suggests the shops of the household before those of the country', ({ assert }) => {
		assert.deepEqual(
			suggestedShops(
				[
					{ name: 'Biocoop', town: null },
					{ name: 'Carrefour', town: 'Auch' },
				],
				'fr',
			),
			[
				{ name: 'Biocoop', town: null },
				{ name: 'Carrefour', town: 'Auch' },
				{ name: 'Lidl', town: null },
				{ name: 'E.Leclerc', town: null },
				{ name: 'Auchan', town: null },
				{ name: 'Intermarché', town: null },
			],
		);
	});
});

test.group('Shopping trips', (group) => {
	group.each.setup(() => resetState());

	test('remembers what was put away and what was not, even once the product is gone', async ({ assert }) => {
		const { ada, bob, household, householdId, tripId, chickenId } = await firstTrip();
		const tripQuery = await app.container.make(ShoppingTripQuery);
		const removeIngredient = await app.container.make(RemoveIngredient);

		await removeIngredient.execute(ada, { householdId, id: chickenId });

		const remembered = await tripQuery.execute(bob, household, tripId);
		assert.equal(remembered?.boughtOn, today(ada.timeZone));
		assert.equal(remembered?.storedCount, 1);
		assert.containsSubset(remembered?.items, [
			{ name: 'Poulet', isFood: true, amount: { quantity: 1000, unit: 'g', container: 'packet', size: 1000 } },
			{ name: 'Lessive', isFood: false, amount: null },
		]);
	});

	test('remembers nothing when nothing was bought', async ({ assert }) => {
		const { ada, householdId } = await firstTrip();
		const storePurchases = await app.container.make(StorePurchases);

		const stored = await storePurchases.execute(ada, { householdId, purchases: [] });

		assert.isNull(valueOf(stored).tripId);
	});

	test('counts what a member paid, and refuses more non-food than the total', async ({ assert }) => {
		const { ada, bob, household, householdId, tripId } = await firstTrip();
		const savePayment = await app.container.make(SaveTripPayment);
		const monthSpending = await app.container.make(MonthSpendingQuery);
		const yearSpending = await app.container.make(YearSpendingQuery);
		const suggested = await app.container.make(SuggestedShopsQuery);
		const payment = { householdId, id: tripId, shop: { name: 'Biocoop', town: 'Auch' }, total: 2995 };

		const refused = await savePayment.execute(bob, { ...payment, nonFoodTotal: 3000 });
		const withoutTotal = await savePayment.execute(bob, { ...payment, total: null, nonFoodTotal: 100 });
		const unknown = await savePayment.execute(bob, { ...payment, id: 'unknown', nonFoodTotal: 0 });
		await savePayment.execute(bob, { ...payment, nonFoodTotal: 650 });

		const month = await monthSpending.execute(ada, household, {});
		const year = await yearSpending.execute(ada, household, {});
		const shops = await suggested.execute(ada, household);
		assert.equal(year?.total, 2995);
		assert.deepEqual(refused, { ok: false, error: { type: 'non_food_over_total' } });
		assert.deepEqual(withoutTotal, { ok: false, error: { type: 'non_food_over_total' } });
		assert.deepEqual(unknown, { ok: false, error: { type: 'shopping_trip_not_found' } });
		assert.deepEqual(month?.spending, { total: 2995, food: 2345, nonFood: 650 });
		assert.deepEqual(shops?.[0], { name: 'Biocoop', town: 'Auch' });
	});

	test('lists a product without a price, even once it left the pantry', async ({ assert }) => {
		const { ada, bob, household, householdId, tripId, chickenId } = await firstTrip();
		const purchasedProducts = await app.container.make(PurchasedProductsQuery);
		const removeIngredient = await app.container.make(RemoveIngredient);
		const lastPurchase = { tripId, boughtOn: today(ada.timeZone) };

		const before = await purchasedProducts.execute(bob, household);
		await removeIngredient.execute(ada, { householdId, id: chickenId });
		const after = await purchasedProducts.execute(bob, household);

		assert.lengthOf(before ?? [], 2);
		assert.containsSubset(before, [{ name: 'Poulet', ingredientId: chickenId }]);
		assert.lengthOf(after ?? [], 2);
		assert.containsSubset(after, [
			{ name: 'Poulet', ingredientId: null, purchaseCount: 1, lastPurchase, price: null },
			{ name: 'Lessive', ingredientId: null, purchaseCount: 1, lastPurchase, price: null },
		]);
	});

	test('keeps the stock and the currency of the household when a trip or the prices go', async ({ assert }) => {
		const { ada, bob, household, householdId, tripId } = await firstTrip();
		const removeTrip = await app.container.make(RemoveShoppingTrip);
		const updateSettings = await app.container.make(UpdateInventorySettings);
		const settings = await app.container.make(InventorySettingsQuery);
		const before = await settings.execute(ada, household);

		const refused = await updateSettings.execute(bob, { householdId, tracksPrices: false });
		const untouched = await settings.execute(bob, household);
		await updateSettings.execute(ada, { householdId, currency: 'CHF' });
		await updateSettings.execute(ada, { householdId, tracksPrices: false });
		await removeTrip.execute(bob, { householdId, id: tripId });

		const after = await settings.execute(ada, household);
		const batches = await db.selectFrom('ingredient_batches').select('quantity').execute();
		const trips = await db.selectFrom('shopping_trips').select('id').execute();
		assert.deepEqual(refused, { ok: false, error: { type: 'not_creator' } });
		assert.deepEqual(before, { tracksExpiry: true, tracksPrices: true, currency: 'EUR', canManage: true });
		assert.deepEqual(untouched, { tracksExpiry: true, tracksPrices: true, currency: 'EUR', canManage: false });
		assert.deepEqual(after, { tracksExpiry: true, tracksPrices: false, currency: 'CHF', canManage: true });
		assert.deepEqual(batches, [{ quantity: 1000 }]);
		assert.lengthOf(trips, 0);
	});

	test('answers a stranger as if the household did not exist, and changes nothing', async ({ assert }) => {
		const { household, householdId, tripId } = await firstTrip();
		const eve = await createUser('eve@example.com');
		const savePayment = await app.container.make(SaveTripPayment);
		const removeTrip = await app.container.make(RemoveShoppingTrip);
		const updateSettings = await app.container.make(UpdateInventorySettings);
		const trips = await app.container.make(ShoppingTripsQuery);
		const tripQuery = await app.container.make(ShoppingTripQuery);
		const month = await app.container.make(MonthSpendingQuery);
		const products = await app.container.make(PurchasedProductsQuery);
		const settings = await app.container.make(InventorySettingsQuery);
		const suggested = await app.container.make(SuggestedShopsQuery);

		const refusals = [
			await savePayment.execute(eve, {
				householdId,
				id: tripId,
				shop: { name: 'Lidl', town: null },
				total: 100,
				nonFoodTotal: null,
			}),
			await removeTrip.execute(eve, { householdId, id: tripId }),
		];

		const settingsRefusal = await updateSettings.execute(eve, { householdId, tracksPrices: false });

		const reads = [
			await trips.execute(eve, household),
			await tripQuery.execute(eve, household, tripId),
			await month.execute(eve, household, {}),
			await products.execute(eve, household),
			await settings.execute(eve, household),
			await suggested.execute(eve, household),
		];

		const stored = await db.selectFrom('shopping_trips').select(['shop', 'total']).execute();
		const storedSettings = await db.selectFrom('inventory_settings').selectAll().execute();

		for (const refusal of refusals) {
			assert.deepEqual(refusal, { ok: false, error: { type: 'household_not_found' } });
		}

		assert.deepEqual(settingsRefusal, { ok: false, error: { type: 'not_creator' } });
		assert.deepEqual(reads, [null, null, null, null, null, null]);
		assert.deepEqual(stored, [{ shop: null, total: null }]);
		assert.lengthOf(storedSettings, 0);
	});
});
