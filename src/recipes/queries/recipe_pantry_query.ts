import { inject } from '@adonisjs/core';
import { findProduct, type PantryProduct } from '#inventory/domain/pantry_product';
import { productMatcher } from '#inventory/domain/product_match';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import { matchPantry } from '#recipes/domain/recipe_pantry';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { Amount } from '#inventory/domain/amount';
import type { RecipeIngredientProperties } from '#recipes/domain/recipe';

export interface RecipePantryView extends Omit<RecipeIngredientProperties, 'ingredientId'> {
	/**
	 * What the recipe uses of the product, counted as the pantry does; null when nothing links the two, 3 carrots and
	 * 700 g.
	 */
	used: Amount | null;
	product: Pick<PantryProduct, 'id' | 'name' | 'quantity' | 'unit'> | null;
	/**
	 * A product found by a close name waits for a member to confirm it.
	 */
	isSuggested: boolean;
	/**
	 * Spoons and pinches never leave the pantry.
	 */
	isMeasured: boolean;
	/**
	 * Null while the product is only suggested, and for the water of the tap.
	 */
	isInStock: boolean | null;
	isListed: boolean;
}

@inject()
export class RecipePantryQuery {
	constructor(
		private readonly shoppingList: ShoppingListQuery,
		private readonly pantryProducts: PantryProductsQuery,
	) {}

	async execute(
		actor: User,
		householdId: HouseholdIdentifier,
		ingredients: RecipeIngredientProperties[],
	): Promise<RecipePantryView[] | null> {
		const [items, products] = await Promise.all([
			this.shoppingList.execute(actor, householdId),
			this.pantryProducts.execute(actor, householdId),
		]);

		if (!items || !products) {
			return null;
		}

		return matchPantry(ingredients, productMatcher(products)).map(
			({
				ingredient: { ingredientId: _confirmed, ...ingredient },
				product,
				amount,
				quantity,
				isSuggested,
				isMissing,
			}) => ({
				...ingredient,
				product: product
					? { id: product.id, name: product.name, quantity: product.quantity, unit: product.unit }
					: null,
				used:
					product && quantity
						? {
								quantity,
								unit: product.unit,
								container: product.unit === 'piece' ? product.lastPack.container : null,
								size: null,
							}
						: null,
				isSuggested,
				isMeasured: amount !== null,
				isInStock: isSuggested || (!product && !isMissing) ? null : !isMissing,
				isListed:
					items.some((item) => item.ingredientId !== null && item.ingredientId === product?.id && !isSuggested) ||
					findProduct(items, ingredient.name) !== undefined,
			}),
		);
	}
}
