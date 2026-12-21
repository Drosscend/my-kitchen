import { inject } from '@adonisjs/core';
import { recipeRefusal } from '#app/recipes/error_messages';
import { AddRecipe } from '#recipes/actions/add_recipe';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AddRecipeController {
	static readonly validator = AddRecipe.validator;

	constructor(private readonly addRecipe: AddRecipe) {}

	async execute({ request, response, session, auth, householdId, params }: HttpContext) {
		const result = await this.addRecipe.execute(auth.getUserOrFail(), {
			...request.only(['recipe']),
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			session.flash('error', recipeRefusal(result.error));

			return response.redirect().back();
		}

		session.flash('success', 'Recette enregistrée');
		session.flash('event', { name: 'recipe-create' });

		return response.redirect().toRoute('recipes.show', { household: params.household, id: result.value.id });
	}
}
