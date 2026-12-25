import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { AddRecipe } from '#recipes/actions/add_recipe';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AddRecipeController {
	static readonly validator = AddRecipe.validator;

	constructor(private readonly addRecipe: AddRecipe) {}

	async execute({ request, response, session, auth, householdId, params, i18n }: HttpContext) {
		const result = await this.addRecipe.execute(auth.getUserOrFail(), {
			...request.only(['recipe']),
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().back();
		}

		session.flash('success', i18n.t('notices.recipe_saved'));
		session.flash('event', { name: 'recipe-create' });

		return response.redirect().toRoute('recipes.show', { household: params.household, id: result.value.id });
	}
}
