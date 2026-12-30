import { inject } from '@adonisjs/core';
import { PriceBookQuery } from '#inventory/queries/price_book_query';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { PriceHistory, UnitPrice } from '#inventory/domain/price';

export interface ShoppingPricesView {
	/**
	 * What is left to buy would cost about this. Null while no item has a price.
	 */
	estimate: (Pick<UnitPrice, 'cents' | 'currency'> & { pricedCount: number; isPartial: boolean }) | null;
	items: (Pick<UnitPrice, 'currency' | 'unit' | 'container'> & { itemId: string; shops: PriceHistory['shops'] })[];
}

const COMPARED_SHOPS = 3;

/**
 * An item that says no quantity counts for one of what was bought last.
 */
@inject()
export class ShoppingPricesQuery {
	constructor(
		private readonly shoppingList: ShoppingListQuery,
		private readonly priceBook: PriceBookQuery,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier): Promise<ShoppingPricesView | null> {
		const items = await this.shoppingList.execute(actor, householdId);
		const book = await this.priceBook.execute(actor, householdId);

		if (!items || !book) {
			return null;
		}

		const toBuy = items.filter(({ taken }) => !taken);

		const costs = toBuy.flatMap(
			({ ingredientId, name, wanted, usualAmount }) =>
				book.costOf({ id: ingredientId, name }, wanted ?? usualAmount) ?? [],
		);

		return {
			estimate:
				costs.length > 0
					? {
							cents: Math.round(costs.reduce((sum, cost) => sum + cost, 0)),
							currency: book.currency,
							pricedCount: costs.length,
							isPartial: costs.length < toBuy.length,
						}
					: null,
			items: items.flatMap((item) => {
				const history = book.historyOf({ id: item.ingredientId, name: item.name });

				return history && history.shops.length > 0
					? [
							{
								itemId: item.id,
								currency: history.currency,
								unit: history.unit,
								container: history.container,
								shops: history.shops.slice(0, COMPARED_SHOPS),
							},
						]
					: [];
			}),
		};
	}
}
