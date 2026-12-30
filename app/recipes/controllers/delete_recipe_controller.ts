import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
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

		if (!result.ok) {
			throw new OperationRefused(result.error, urlFor('recipes.index', { household: params.household }));
		}

		session.flash('success', i18n.t('notices.recipe_deleted'));

		return response.redirect().toRoute('recipes.index', { household: params.household });
	}
}
