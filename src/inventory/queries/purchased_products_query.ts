import { inject } from '@adonisjs/core';
import { parseCategory, type IngredientCategory } from '#inventory/domain/catalog';
import { groupByProduct, percentAbove, type UnitPrice } from '#inventory/domain/price';
import { PriceBookQuery } from '#inventory/queries/price_book_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

export interface PurchasedProductView {
	ingredientId: string | null;
	name: string;
	category: IngredientCategory;
	purchaseCount: number;
	lastPurchase: { tripId: string; boughtOn: string };
	/**
	 * With its change since the purchase before, whatever the shop. Null for a product without a price.
	 */
	price: (UnitPrice & { percent: number | null }) | null;
}

/**
 * Every product the household ever bought, in the pantry or not, the most often bought first.
 */
@inject()
export class PurchasedProductsQuery {
	constructor(
		private readonly priceBook: PriceBookQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier): Promise<PurchasedProductView[] | null> {
		const book = await this.priceBook.execute(actor, householdId);

		if (!book) {
			return null;
		}

		const purchases = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_trip_items')
			.innerJoin('shopping_trips', 'shopping_trips.id', 'shopping_trip_items.trip_id')
			.select([
				'shopping_trips.id as tripId',
				'shopping_trips.bought_on as boughtOn',
				'shopping_trip_items.ingredient_id as ingredientId',
				'shopping_trip_items.name',
				'shopping_trip_items.category',
			])
			.where('shopping_trips.household_id', '=', householdId.toString())
			.orderBy('shopping_trips.bought_on', 'desc')
			.orderBy('shopping_trips.created_at', 'desc')
			.orderBy('shopping_trip_items.id')
			.execute();

		return groupByProduct(purchases)
			.map((bought) => {
				const [{ name, category, tripId, boughtOn }] = bought;
				const ingredientId = bought.find((purchase) => purchase.ingredientId !== null)?.ingredientId ?? null;
				const history = book.historyOf({ id: ingredientId, name });

				return {
					ingredientId,
					name,
					category: parseCategory(category),
					purchaseCount: new Set(bought.map((purchase) => purchase.tripId)).size,
					lastPurchase: { tripId, boughtOn },
					price: history && {
						cents: history.cents,
						currency: history.currency,
						unit: history.unit,
						container: history.container,
						percent: history.change === null ? null : percentAbove(history.cents, history.cents - history.change),
					},
				};
			})
			.toSorted((a, b) => b.purchaseCount - a.purchaseCount);
	}
}
