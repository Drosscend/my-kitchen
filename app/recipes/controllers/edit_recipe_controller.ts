import { inject } from '@adonisjs/core';
import RecipeTransformer from '#app/recipes/transformers/recipe_transformer';
import { RecipeQuery } from '#recipes/queries/recipe_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class EditRecipeController {
	constructor(private readonly recipeQuery: RecipeQuery) {}

	async render({ inertia, params, response, auth, householdId }: HttpContext) {
		const recipe = await this.recipeQuery.execute(auth.getUserOrFail(), householdId, params.id);

		if (!recipe) {
			response.status(404);

			return inertia.render('errors/not_found', {});
		}

		return inertia.render('recipes/edit', { recipe: RecipeTransformer.transform(recipe) });
	}
}
