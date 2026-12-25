import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import RecipeTransformer from '#app/recipes/transformers/recipe_transformer';
import { RecipeQuery } from '#recipes/queries/recipe_query';

@inject()
export default class EditRecipeController {
	constructor(private readonly recipeQuery: RecipeQuery) {}

	async render({ inertia, params, auth, householdId }: HttpContext) {
		const recipe = await this.recipeQuery.execute(auth.getUserOrFail(), householdId, params.id);

		if (!recipe) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('recipes/edit', { recipe: RecipeTransformer.transform(recipe) });
	}
}
