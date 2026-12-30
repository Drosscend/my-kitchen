import { inject } from '@adonisjs/core';
import { today } from '#core/dates';
import { dealIn, isOldPrice, shopStanding, type PriceComparison, type UnitPrice } from '#inventory/domain/price';
import { InventoryQuery, type IngredientView } from '#inventory/queries/inventory_query';
import { PriceBookQuery } from '#inventory/queries/price_book_query';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

/**
 * A product of the pantry worth buying in a shop, although nobody asked for it.
 */
interface Deal
	extends
		UnitPrice,
		Pick<IngredientView, 'name' | 'category' | 'state' | 'isLowStock'>,
		Pick<PriceComparison['shops'][number], 'boughtOn'> {
	ingredientId: string;
	stock: Pick<IngredientView, 'quantity' | 'unit' | 'container'>;
	isOld: boolean;
	next: Pick<PriceComparison['shops'][number], 'shop' | 'cents'>;
}

export interface ShoppingPricesView {
	/**
	 * What is left to buy would cost about this, each item where it is the cheapest. Null while no item has a price.
	 */
	estimate:
		| (Pick<UnitPrice, 'cents' | 'currency'> & { pricedCount: number; isPartial: boolean; isCompared: boolean })
		| null;
	items: (Pick<UnitPrice, 'currency' | 'unit' | 'container'> & { itemId: string; shops: PriceComparison['shops'] })[];
	/**
	 * The list as seen from each shop, the last one visited first. Empty while the household only knows one.
	 */
	shops: {
		shop: string;
		bestItemIds: string[];
		elsewhereItemIds: string[];
		/**
		 * What buying the items left where they are cheaper would save, in cents.
		 */
		gain: number;
		deals: Deal[];
	}[];
}

/**
 * An item that says no quantity counts for one of what was bought last.
 */
@inject()
export class ShoppingPricesQuery {
	constructor(
		private readonly shoppingList: ShoppingListQuery,
		private readonly priceBook: PriceBookQuery,
		private readonly inventory: InventoryQuery,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier): Promise<ShoppingPricesView | null> {
		const items = await this.shoppingList.execute(actor, householdId);
		const book = await this.priceBook.execute(actor, householdId);

		if (!items || !book) {
			return null;
		}

		const shops = book.shops.length > 1 ? book.shops : [];
		const pantry = shops.length > 0 ? await this.inventory.execute(actor, { householdId: householdId.toString() }) : [];
		const listedIds = new Set(items.map(({ ingredientId }) => ingredientId));

		const priced = items.flatMap((item) => {
			const product = { id: item.ingredientId, name: item.name };
			const comparison = book.comparisonOf(product);

			return comparison
				? [{ item, comparison, cost: item.taken ? null : book.costOf(product, item.wanted ?? item.usualAmount) }]
				: [];
		});

		const unlisted = (pantry ?? [])
			.filter(({ id }) => !listedIds.has(id))
			.flatMap((ingredient) => {
				const comparison = book.comparisonOf(ingredient);

				return comparison ? [{ ingredient, comparison }] : [];
			});

		const costs = priced.flatMap(({ comparison, cost }) => {
			const isCompared = comparison.shops.length > 1;

			return cost === null
				? []
				: [{ isCompared, cents: isCompared ? costAt(comparison.shops[0].cents, cost, comparison) : cost }];
		});

		const currentDay = today(actor.timeZone);

		return {
			estimate:
				costs.length > 0
					? {
							cents: Math.round(costs.reduce((sum, { cents }) => sum + cents, 0)),
							currency: book.currency,
							pricedCount: costs.length,
							isPartial: costs.length < items.filter(({ taken }) => !taken).length,
							isCompared: costs.some(({ isCompared }) => isCompared),
						}
					: null,
			items: priced
				.filter(({ comparison }) => comparison.shops.length > 0)
				.map(({ item, comparison }) => ({
					itemId: item.id,
					currency: comparison.currency,
					unit: comparison.unit,
					container: comparison.container,
					shops: comparison.shops,
				})),
			shops: shops.map((shop) => {
				const elsewhere = priced.filter(({ comparison }) => shopStanding(comparison.shops, shop) === 'elsewhere');

				const gain = elsewhere.reduce((sum, { comparison, cost }) => {
					const here = comparison.shops.find((candidate) => candidate.shop === shop);

					return here && cost !== null ? sum + costAt(here.cents - comparison.shops[0].cents, cost, comparison) : sum;
				}, 0);

				return {
					shop,
					bestItemIds: priced
						.filter(({ comparison }) => shopStanding(comparison.shops, shop) === 'best')
						.map(({ item }) => item.id),
					elsewhereItemIds: elsewhere.map(({ item }) => item.id),
					gain: Math.round(gain),
					deals: unlisted
						.flatMap(({ ingredient, comparison }) => {
							const deal = dealIn(comparison.shops, shop);

							return deal ? [{ ingredient, comparison, deal }] : [];
						})
						.toSorted(
							(a, b) =>
								Number(isRunningOut(b.ingredient)) - Number(isRunningOut(a.ingredient)) ||
								b.deal.percent - a.deal.percent,
						)
						.map(({ ingredient, comparison, deal }) => ({
							ingredientId: ingredient.id,
							name: ingredient.name,
							category: ingredient.category,
							state: ingredient.state,
							isLowStock: ingredient.isLowStock,
							stock: { quantity: ingredient.quantity, unit: ingredient.unit, container: ingredient.container },
							cents: deal.best.cents,
							currency: comparison.currency,
							unit: comparison.unit,
							container: comparison.container,
							boughtOn: deal.best.boughtOn,
							isOld: isOldPrice(deal.best.boughtOn, currentDay),
							next: { shop: deal.next.shop, cents: deal.next.cents },
						})),
				};
			}),
		};
	}
}

/**
 * The cost of the same amount, known at the last price, at another price of the unit.
 */
function costAt(cents: number, cost: number, last: UnitPrice) {
	return last.cents > 0 ? (cost * cents) / last.cents : 0;
}

function isRunningOut({ quantity, isLowStock }: IngredientView) {
	return quantity === 0 || isLowStock;
}
