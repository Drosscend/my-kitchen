import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { TakeOutRecipe } from '#recipes/actions/take_out_recipe';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class TakeOutRecipeController {
	static readonly validator = TakeOutRecipe.validator;

	constructor(private readonly takeOutRecipe: TakeOutRecipe) {}

	async execute({ request, response, auth, session, params, householdId, i18n }: HttpContext) {
		const result = await this.takeOutRecipe.execute(auth.getUserOrFail(), {
			...request.only(['used', 'boxes']),
			householdId: householdId.toString(),
			recipeId: params.id,
		});

		if (!result.ok) {
			throw new OperationRefused(
				result.error,
				result.error.type === 'recipe_not_found' ? urlFor('recipes.index', { household: params.household }) : undefined,
			);
		}

		const { taken, storedBoxes: boxes } = result.value;
		session.flash('success', i18n.t('notices.recipe_taken_out'));
		session.flash('event', { name: 'recipe-take-out', data: { count: taken.length, boxes } });

		return response.redirect().toRoute('recipes.show', { household: params.household, id: params.id });
	}
}
