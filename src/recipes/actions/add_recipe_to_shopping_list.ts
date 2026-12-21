import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, type Err } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { AddShoppingItems, type AddShoppingItemsResult } from '#inventory/actions/add_shopping_items';
import { purchaseAmount } from '#recipes/domain/recipe_amount';
import { RecipeQuery } from '#recipes/queries/recipe_query';
import type { User } from '#identity/domain/user';
import type { RecipeNotFoundError } from '#recipes/domain/recipe';
import type { InferInput } from '@vinejs/vine/types';

/**
 * The recipe no longer has one of the ingredients picked.
 */
interface IngredientsChangedError {
	type: 'ingredients_changed';
}

type AddRecipeToShoppingListResult = AddShoppingItemsResult | Err<RecipeNotFoundError | IngredientsChangedError>;

/**
 * Lists the ingredients of a recipe picked by their ref. RecipeQuery answers
 * null to a stranger as for an unknown recipe.
 */
@inject()
export class AddRecipeToShoppingList {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		recipeId: vine.string(),
		refs: vine.array(vine.string()).minLength(1),
	});

	constructor(
		private readonly recipes: RecipeQuery,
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

		return this.addShoppingItems.execute(actor, {
			householdId: householdId.toString(),
			items: recipe.ingredients
				.filter((ingredient) => refs.includes(ingredient.ref))
				.map((ingredient) => ({
					// A recipe names its ingredients more freely than the list does.
					name: ingredient.name.slice(0, 100),
					amount: purchaseAmount(ingredient.amount, ingredient.unit) ?? undefined,
				})),
		});
	}
}
