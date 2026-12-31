import { inject } from '@adonisjs/core';
import { normalizeText } from '#core/text';
import { parseCategory, type IngredientCategory } from '#inventory/domain/catalog';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { Amount } from '#inventory/domain/amount';
import type { Shop } from '#inventory/domain/shop';
import type { ShoppingTripIdentifier } from '#inventory/domain/shopping_trip_identifier';

interface NewShoppingTrip {
	id: ShoppingTripIdentifier;
	householdId: HouseholdIdentifier;
	boughtOn: string;
	payment?: TripPayment;
	items: {
		ingredientId: string | null;
		/**
		 * As the receipt printed it.
		 */
		text?: string | null;
		name: string;
		category: IngredientCategory;
		isFood: boolean;
		amount: Amount | null;
		price: number | null;
	}[];
}

export interface TripPayment {
	shop: Shop | null;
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
				shop: payment?.shop?.name,
				town: payment?.shop?.town,
				total: payment?.total,
				non_food_total: payment?.nonFoodTotal,
				created_at: new Date(),
			})
			.execute();

		await database
			.insertInto('shopping_trip_items')
			.values(
				items.map(({ ingredientId, text, name, category, isFood, amount, price }) => ({
					trip_id: id.toString(),
					ingredient_id: ingredientId,
					text,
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

	/**
	 * The town does not count: one reading may miss it, and the same receipt must not be stored twice.
	 */
	async isRecorded(
		householdId: HouseholdIdentifier,
		{ shop, boughtOn, total }: { shop: Shop | null; boughtOn: string; total: number | null },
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

		return trips.some((trip) => normalizeText(trip.shop ?? '') === normalizeText(shop?.name ?? ''));
	}

	async savePayment(householdId: HouseholdIdentifier, id: string, { shop, total, nonFoodTotal }: TripPayment) {
		const result = await this.transactions
			.currentDatabase()
			.updateTable('shopping_trips')
			.set({ shop: shop?.name ?? null, town: shop?.town ?? null, total, non_food_total: nonFoodTotal })
			.where('household_id', '=', householdId.toString())
			.where('id', '=', id)
			.executeTakeFirst();

		return result.numUpdatedRows > 0n;
	}

	/**
	 * What is no food and never reached the pantry: null for anything else.
	 */
	async findLeftOut(householdId: HouseholdIdentifier, { tripId, itemId }: { tripId: string; itemId: string }) {
		const item = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_trip_items')
			.innerJoin('shopping_trips', 'shopping_trips.id', 'shopping_trip_items.trip_id')
			.select('shopping_trip_items.category')
			.where('shopping_trips.household_id', '=', householdId.toString())
			.where('shopping_trips.id', '=', tripId)
			.where('shopping_trip_items.id', '=', itemId)
			.where('shopping_trip_items.is_food', '=', false)
			.where('shopping_trip_items.ingredient_id', 'is', null)
			.executeTakeFirst();

		return item ? { category: parseCategory(item.category) } : null;
	}

	async linkItem(itemId: string, ingredientId: string) {
		await this.transactions
			.currentDatabase()
			.updateTable('shopping_trip_items')
			.set({ ingredient_id: ingredientId })
			.where('id', '=', itemId)
			.execute();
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
}
