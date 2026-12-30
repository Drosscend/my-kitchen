import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { PlanRecipe } from '#recipes/actions/plan_recipe';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class PlanRecipeController {
	static readonly validator = PlanRecipe.validator;

	constructor(private readonly planRecipe: PlanRecipe) {}

	async execute({ request, response, auth, session, params, householdId, i18n }: HttpContext) {
		const { isPlanned } = request.only(['isPlanned']);

		const result = await this.planRecipe.execute(auth.getUserOrFail(), {
			isPlanned,
			householdId: householdId.toString(),
			recipeId: params.id,
		});

		if (!result.ok) {
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().toRoute('recipes.index', { household: params.household });
		}

		session.flash('event', { name: 'recipe-plan', data: { isPlanned } });

		return response.redirect().back();
	}
}
