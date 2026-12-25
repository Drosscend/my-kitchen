import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { DeleteRecipe } from '#recipes/actions/delete_recipe';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class DeleteRecipeController {
	constructor(private readonly deleteRecipe: DeleteRecipe) {}

	async execute({ response, session, params, auth, householdId, i18n }: HttpContext) {
		const result = await this.deleteRecipe.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
			id: params.id,
		});

		if (result.ok) {
			session.flash('success', i18n.t('notices.recipe_deleted'));
		} else {
			session.flash('error', refusalText(i18n, result.error));
		}

		return response.redirect().toRoute('recipes.index', { household: params.household });
	}
}
