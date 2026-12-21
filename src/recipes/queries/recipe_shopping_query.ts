import { inject } from '@adonisjs/core';
import { findProduct } from '#inventory/domain/pantry_product';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { RecipeIngredientProperties } from '#recipes/domain/recipe';

export interface RecipeShoppingView extends RecipeIngredientProperties {
	status: 'listed' | 'in_stock' | 'missing';
}

/**
 * What the pantry and the shopping list already hold of a recipe, by name:
 * quantities are not compared. Null for a stranger.
 */
@inject()
export class RecipeShoppingQuery {
	constructor(
		private readonly shoppingList: ShoppingListQuery,
		private readonly pantryProducts: PantryProductsQuery,
	) {}

	async execute(
		actor: User,
		householdId: HouseholdIdentifier,
		ingredients: RecipeIngredientProperties[],
	): Promise<RecipeShoppingView[] | null> {
		const [items, products] = await Promise.all([
			this.shoppingList.execute(actor, householdId),
			this.pantryProducts.execute(actor, householdId),
		]);

		if (!items || !products) {
			return null;
		}

		const inStock = products.filter((product) => product.quantity > 0);

		const status = (name: string): RecipeShoppingView['status'] => {
			if (findProduct(items, name)) {
				return 'listed';
			}

			return findProduct(inStock, name) ? 'in_stock' : 'missing';
		};

		return ingredients.map((ingredient) => ({ ...ingredient, status: status(ingredient.name) }));
	}
}
