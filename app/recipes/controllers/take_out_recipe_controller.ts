import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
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

		if (result.ok) {
			const { taken, storedBoxes: boxes } = result.value;
			session.flash('success', i18n.t('notices.recipe_taken_out'));
			session.flash('event', { name: 'recipe-take-out', data: { count: taken.length, boxes } });
		} else {
			session.flash('error', refusalText(i18n, result.error));
		}

		return result.ok || result.error.type !== 'recipe_not_found'
			? response.redirect().toRoute('recipes.show', { household: params.household, id: params.id })
			: response.redirect().toRoute('recipes.index', { household: params.household });
	}
}
