import { inject } from '@adonisjs/core';
import RecipeTransformer from '#app/recipes/transformers/recipe_transformer';
import ShoppingIngredientTransformer from '#app/recipes/transformers/shopping_ingredient_transformer';
import { RecipeQuery } from '#recipes/queries/recipe_query';
import { RecipeShoppingQuery } from '#recipes/queries/recipe_shopping_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RecipeController {
	constructor(
		private readonly recipeQuery: RecipeQuery,
		private readonly recipeShopping: RecipeShoppingQuery,
	) {}

	async render({ inertia, params, response, auth, householdId }: HttpContext) {
		const user = auth.getUserOrFail();
		const recipe = await this.recipeQuery.execute(user, householdId, params.id);
		const shopping = recipe && (await this.recipeShopping.execute(user, householdId, recipe.ingredients));

		if (!recipe || !shopping) {
			response.status(404);

			return inertia.render('errors/not_found', {});
		}

		return inertia.render('recipes/show', {
			recipe: RecipeTransformer.transform(recipe),
			shopping: ShoppingIngredientTransformer.transform(shopping),
		});
	}
}
