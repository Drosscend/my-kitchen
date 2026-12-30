import { inject } from '@adonisjs/core';
import { isTapWater, plainName, productMatcher } from '#inventory/domain/product_match';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { PriceBookQuery } from '#inventory/queries/price_book_query';
import { matchPantry } from '#recipes/domain/recipe_pantry';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { IngredientCategory } from '#inventory/domain/catalog';
import type { Currency } from '#inventory/domain/spending';
import type { RecipeView } from '#recipes/queries/recipe_query';

export interface RecipeCostView {
	/**
	 * In cents, at the last price of each product.
	 */
	total: number;
	perServing: number;
	currency: Currency;
	lines: {
		ref: string;
		name: string;
		amount: number | null;
		unit: string | null;
		category: IngredientCategory | null;
		cents: number;
	}[];
	/**
	 * Spoons, pinches, and what no receipt gives a price to.
	 */
	uncounted: string[];
	/**
	 * A product the recipe measures has no price: it costs more than that.
	 */
	isPartial: boolean;
}

/**
 * Null while less than half of what the recipe measures has a price: the sum would mislead.
 */
@inject()
export class RecipeCostQuery {
	constructor(
		private readonly pantryProducts: PantryProductsQuery,
		private readonly priceBook: PriceBookQuery,
	) {}

	async execute(
		actor: User,
		householdId: HouseholdIdentifier,
		{ baseServings, ingredients }: Pick<RecipeView, 'baseServings' | 'ingredients'>,
	): Promise<RecipeCostView | null> {
		const products = await this.pantryProducts.execute(actor, householdId);
		const book = await this.priceBook.execute(actor, householdId);

		if (!products || !book) {
			return null;
		}

		const bought = matchPantry(ingredients, productMatcher(products))
			.filter(({ ingredient }) => !isTapWater(ingredient.name))
			.map(({ ingredient, amount, isSuggested, ...match }) => {
				const product = isSuggested ? undefined : match.product;
				const priced = { id: product?.id ?? null, name: product?.name ?? plainName(ingredient.name) };

				return {
					ingredient,
					isMeasured: amount !== null,
					category: product?.category ?? null,
					cost: amount && book.costOf(priced, amount, product?.lastPack),
				};
			});

		const measuredCount = bought.filter(({ isMeasured }) => isMeasured).length;

		const lines = bought.flatMap(({ ingredient: { ref, name, amount, unit }, category, cost }) =>
			cost === null ? [] : [{ ref, name: plainName(name), amount, unit, category, cents: Math.round(cost) }],
		);

		if (lines.length === 0 || lines.length * 2 < measuredCount) {
			return null;
		}

		const total = lines.reduce((sum, { cents }) => sum + cents, 0);

		return {
			total,
			perServing: Math.round(total / baseServings),
			currency: book.currency,
			lines,
			uncounted: [
				...new Set(bought.filter(({ cost }) => cost === null).map(({ ingredient }) => plainName(ingredient.name))),
			],
			isPartial: lines.length < measuredCount,
		};
	}
}
