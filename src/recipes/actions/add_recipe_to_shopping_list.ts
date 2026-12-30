import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, type Err } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { AddShoppingItems, type AddShoppingItemsResult } from '#inventory/actions/add_shopping_items';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { purchaseAmount } from '#recipes/domain/recipe_amount';
import { RecipeQuery } from '#recipes/queries/recipe_query';
import type { User } from '#identity/domain/user';
import type { IngredientsChangedError, RecipeNotFoundError } from '#recipes/domain/recipe';
import type { InferInput } from '@vinejs/vine/types';

type AddRecipeToShoppingListResult = AddShoppingItemsResult | Err<RecipeNotFoundError | IngredientsChangedError>;

@inject()
export class AddRecipeToShoppingList {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		recipeId: vine.string(),
		refs: vine.array(vine.string()).minLength(1),
	});

	constructor(
		private readonly recipes: RecipeQuery,
		private readonly pantryProducts: PantryProductsQuery,
		private readonly addShoppingItems: AddShoppingItems,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof AddRecipeToShoppingList.validator>,
	): Promise<AddRecipeToShoppingListResult> {
		const { householdId, recipeId, refs } = await AddRecipeToShoppingList.validator.validate(input);
		const recipe = await this.recipes.execute(actor, householdId, recipeId);

		if (!recipe) {
			return err({ type: 'recipe_not_found' });
		}

		if (refs.some((ref) => !recipe.ingredients.some((ingredient) => ingredient.ref === ref))) {
			return err({ type: 'ingredients_changed' });
		}

		const products = await this.pantryProducts.execute(actor, householdId);

		return this.addShoppingItems.execute(actor, {
			householdId: householdId.toString(),
			items: recipe.ingredients
				.filter((ingredient) => refs.includes(ingredient.ref))
				.map((ingredient) => {
					const product = products?.find(({ id }) => id === ingredient.ingredientId);

					return {
						// A recipe names its ingredients more freely than the list does.
						name: product?.name ?? ingredient.name.slice(0, 100),
						state: product?.state,
						amount: purchaseAmount(ingredient.amount, ingredient.unit) ?? undefined,
					};
				}),
		});
	}
}
