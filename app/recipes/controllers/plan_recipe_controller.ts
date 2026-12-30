import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { PlanRecipe } from '#recipes/actions/plan_recipe';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class PlanRecipeController {
	static readonly validator = PlanRecipe.validator;

	constructor(private readonly planRecipe: PlanRecipe) {}

	async execute({ request, response, auth, session, params, householdId }: HttpContext) {
		const { isPlanned } = request.only(['isPlanned']);

		const result = await this.planRecipe.execute(auth.getUserOrFail(), {
			isPlanned,
			householdId: householdId.toString(),
			recipeId: params.id,
		});

		if (!result.ok) {
			throw new OperationRefused(result.error, urlFor('recipes.index', { household: params.household }));
		}

		session.flash('event', { name: 'recipe-plan', data: { isPlanned } });

		return response.redirect().back();
	}
}
