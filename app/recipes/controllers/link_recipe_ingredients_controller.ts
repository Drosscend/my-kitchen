import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { LinkRecipeIngredients } from '#recipes/actions/link_recipe_ingredients';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class LinkRecipeIngredientsController {
	static readonly validator = LinkRecipeIngredients.validator;

	constructor(private readonly linkRecipeIngredients: LinkRecipeIngredients) {}

	async execute({ request, response, auth, session, params, householdId, i18n }: HttpContext) {
		const result = await this.linkRecipeIngredients.execute(auth.getUserOrFail(), {
			...request.only(['links']),
			householdId: householdId.toString(),
			recipeId: params.id,
		});

		if (result.ok) {
			session.flash('event', { name: 'recipe-link' });
		} else {
			session.flash('error', refusalText(i18n, result.error));
		}

		return result.ok || result.error.type !== 'recipe_not_found'
			? response.redirect().toRoute('recipes.show', { household: params.household, id: params.id })
			: response.redirect().toRoute('recipes.index', { household: params.household });
	}
}
