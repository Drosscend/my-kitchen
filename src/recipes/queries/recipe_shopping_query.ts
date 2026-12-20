import { inject } from '@adonisjs/core';
import { findProduct } from '#inventory/domain/pantry_product';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { RecipeIngredientProperties } from '#recipes/domain/recipe';

export interface RecipeShoppingView extends RecipeIngredientProperties {
	status: 'listed' | 'in_stock' | 'missing';
}

/**
 * What the pantry and the shopping list already hold of a recipe, by name:
 * quantities are not compared.
 */
@inject()
export class RecipeShoppingQuery {
	constructor(
		private readonly shoppingList: ShoppingListQuery,
		private readonly pantryProducts: PantryProductsQuery,
	) {}

	async execute(
		householdId: HouseholdIdentifier,
		ingredients: RecipeIngredientProperties[],
	): Promise<RecipeShoppingView[]> {
		const [items, products] = await Promise.all([
			this.shoppingList.execute(householdId),
			this.pantryProducts.execute(householdId),
		]);

		const inStock = products.filter((product) => product.quantity > 0);

		function status(name: string): RecipeShoppingView['status'] {
			if (findProduct(items, name)) {
				return 'listed';
			}

			return findProduct(inStock, name) ? 'in_stock' : 'missing';
		}

		return ingredients.map((ingredient) => ({ ...ingredient, status: status(ingredient.name) }));
	}
}
