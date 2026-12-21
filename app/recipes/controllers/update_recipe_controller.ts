import { inject } from '@adonisjs/core';
import { recipeRefusal } from '#app/recipes/error_messages';
import { UpdateRecipe } from '#recipes/actions/update_recipe';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateRecipeController {
	static readonly validator = UpdateRecipe.validator;

	constructor(private readonly updateRecipe: UpdateRecipe) {}

	async execute({ request, response, session, params, auth, householdId }: HttpContext) {
		const result = await this.updateRecipe.execute(auth.getUserOrFail(), {
			...request.only(['recipe']),
			householdId: householdId.toString(),
			id: params.id,
		});

		if (result.ok) {
			session.flash('success', 'Recette enregistrée');

			return response.redirect().toRoute('recipes.show', { household: params.household, id: params.id });
		}

		session.flash('error', recipeRefusal(result.error));

		return result.error.type === 'invalid_recipe'
			? response.redirect().back()
			: response.redirect().toRoute('recipes.index', { household: params.household });
	}
}
