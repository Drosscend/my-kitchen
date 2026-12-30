import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { UpdateRecipe } from '#recipes/actions/update_recipe';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateRecipeController {
	static readonly validator = UpdateRecipe.validator;

	constructor(private readonly updateRecipe: UpdateRecipe) {}

	async execute({ request, response, session, params, auth, householdId, i18n }: HttpContext) {
		const result = await this.updateRecipe.execute(auth.getUserOrFail(), {
			...request.only(['recipe']),
			householdId: householdId.toString(),
			id: params.id,
		});

		if (!result.ok) {
			throw new OperationRefused(
				result.error,
				result.error.type === 'invalid_recipe' ? undefined : urlFor('recipes.index', { household: params.household }),
			);
		}

		session.flash('success', i18n.t('notices.recipe_saved'));

		return response.redirect().toRoute('recipes.show', { household: params.household, id: params.id });
	}
}
