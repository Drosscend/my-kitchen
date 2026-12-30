import { inject } from '@adonisjs/core';
import { normalizeText } from '#core/text';
import { parseCurrency, type SpendingSettings } from '#inventory/domain/spending';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { Amount } from '#inventory/domain/amount';
import type { IngredientCategory } from '#inventory/domain/catalog';
import type { ShoppingTripIdentifier } from '#inventory/domain/shopping_trip_identifier';

interface NewShoppingTrip {
	id: ShoppingTripIdentifier;
	householdId: HouseholdIdentifier;
	boughtOn: string;
	payment?: TripPayment;
	items: {
		ingredientId: string | null;
		name: string;
		category: IngredientCategory;
		isFood: boolean;
		amount: Amount | null;
		price: number | null;
	}[];
}

export interface TripPayment {
	shop: string | null;
	total: number | null;
	nonFoodTotal: number | null;
}

@inject()
export class ShoppingTripRepository {
	constructor(private readonly transactions: TransactionManager) {}

	async insert({ id, householdId, boughtOn, payment, items }: NewShoppingTrip) {
		const database = this.transactions.currentDatabase();

		await database
			.insertInto('shopping_trips')
			.values({
				id: id.toString(),
				household_id: householdId.toString(),
				bought_on: boughtOn,
				shop: payment?.shop,
				total: payment?.total,
				non_food_total: payment?.nonFoodTotal,
				created_at: new Date(),
			})
			.execute();

		await database
			.insertInto('shopping_trip_items')
			.values(
				items.map(({ ingredientId, name, category, isFood, amount, price }) => ({
					trip_id: id.toString(),
					ingredient_id: ingredientId,
					name,
					category,
					is_food: isFood,
					price,
					quantity: amount?.quantity,
					unit: amount?.unit,
					container: amount?.container,
					size: amount?.size,
				})),
			)
			.execute();
	}

	async isRecorded(
		householdId: HouseholdIdentifier,
		{ shop, boughtOn, total }: { shop: string | null; boughtOn: string; total: number | null },
	) {
		if (total === null) {
			return false;
		}

		const trips = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_trips')
			.select('shop')
			.where('household_id', '=', householdId.toString())
			.where('bought_on', '=', boughtOn)
			.where('total', '=', total)
			.execute();

		return trips.some((trip) => normalizeText(trip.shop ?? '') === normalizeText(shop ?? ''));
	}

	async savePayment(householdId: HouseholdIdentifier, id: string, { shop, total, nonFoodTotal }: TripPayment) {
		const result = await this.transactions
			.currentDatabase()
			.updateTable('shopping_trips')
			.set({ shop, total, non_food_total: nonFoodTotal })
			.where('household_id', '=', householdId.toString())
			.where('id', '=', id)
			.executeTakeFirst();

		return result.numUpdatedRows > 0n;
	}

	async delete(householdId: HouseholdIdentifier, id: string) {
		const result = await this.transactions
			.currentDatabase()
			.deleteFrom('shopping_trips')
			.where('household_id', '=', householdId.toString())
			.where('id', '=', id)
			.executeTakeFirst();

		return result.numDeletedRows > 0n;
	}

	async findSettings(householdId: HouseholdIdentifier): Promise<SpendingSettings | null> {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('spending_settings')
			.select(['is_tracked', 'currency'])
			.where('household_id', '=', householdId.toString())
			.executeTakeFirst();

		return record ? { isTracked: record.is_tracked, currency: parseCurrency(record.currency) } : null;
	}

	/**
	 * The first payment settles the currency: a member who reads another language must not see it change.
	 */
	async settleSettings(householdId: HouseholdIdentifier, { isTracked, currency }: SpendingSettings) {
		await this.transactions
			.currentDatabase()
			.insertInto('spending_settings')
			.values({ household_id: householdId.toString(), is_tracked: isTracked, currency })
			.onConflict((conflict) => conflict.column('household_id').doNothing())
			.execute();
	}

	async saveSettings(householdId: HouseholdIdentifier, { isTracked, currency }: SpendingSettings) {
		await this.transactions
			.currentDatabase()
			.insertInto('spending_settings')
			.values({ household_id: householdId.toString(), is_tracked: isTracked, currency })
			.onConflict((conflict) => conflict.column('household_id').doUpdateSet({ is_tracked: isTracked, currency }))
			.execute();
	}
}
