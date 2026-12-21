import { inject } from '@adonisjs/core';
import { err, type Err } from '#core/result';
import { AddShoppingItems, type AddShoppingItemsResult } from '#inventory/actions/add_shopping_items';
import { purchaseAmount } from '#recipes/domain/recipe_amount';
import { RecipeQuery } from '#recipes/queries/recipe_query';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { RecipeNotFoundError } from '#recipes/domain/recipe';

export interface AddRecipeToShoppingListParams {
	actor: User;
	householdId: HouseholdIdentifier;
	recipeId: string;
	/**
	 * The refs of the ingredients to buy.
	 */
	refs: string[];
}

export type AddRecipeToShoppingListResult = AddShoppingItemsResult | Err<RecipeNotFoundError>;

@inject()
export class AddRecipeToShoppingList {
	constructor(
		private readonly recipes: RecipeQuery,
		private readonly addShoppingItems: AddShoppingItems,
	) {}

	async execute(params: AddRecipeToShoppingListParams): Promise<AddRecipeToShoppingListResult> {
		const recipe = await this.recipes.execute(params.householdId, params.recipeId);

		if (!recipe) {
			return err({ type: 'recipe_not_found' });
		}

		return this.addShoppingItems.execute(params.actor, {
			householdId: params.householdId.toString(),
			items: recipe.ingredients
				.filter((ingredient) => params.refs.includes(ingredient.ref))
				.map((ingredient) => ({
					// A recipe names its ingredients more freely than the list does.
					name: ingredient.name.slice(0, 100),
					amount: purchaseAmount(ingredient.amount, ingredient.unit) ?? undefined,
				})),
		});
	}
}
