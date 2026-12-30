import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { LinkRecipeIngredients } from '#recipes/actions/link_recipe_ingredients';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class LinkRecipeIngredientsController {
	static readonly validator = LinkRecipeIngredients.validator;

	constructor(private readonly linkRecipeIngredients: LinkRecipeIngredients) {}

	async execute({ request, response, auth, session, params, householdId }: HttpContext) {
		const result = await this.linkRecipeIngredients.execute(auth.getUserOrFail(), {
			...request.only(['links']),
			householdId: householdId.toString(),
			recipeId: params.id,
		});

		if (!result.ok) {
			throw new OperationRefused(
				result.error,
				result.error.type === 'recipe_not_found' ? urlFor('recipes.index', { household: params.household }) : undefined,
			);
		}

		session.flash('event', { name: 'recipe-link' });

		return response.redirect().toRoute('recipes.show', { household: params.household, id: params.id });
	}
}
