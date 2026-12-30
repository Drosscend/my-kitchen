import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { TakeOutCookedRecipe } from '#cooking/actions/take_out_cooked_recipe';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class TakeOutCookedRecipeController {
	static readonly validator = TakeOutCookedRecipe.validator;

	constructor(private readonly takeOutCookedRecipe: TakeOutCookedRecipe) {}

	async execute({ request, response, auth, session, params, i18n }: HttpContext) {
		const result = await this.takeOutCookedRecipe.execute(auth.getUserOrFail(), {
			...request.only(['used', 'boxes']),
			code: params.code,
		});

		if (!result.ok) {
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().toRoute('cooking.show', { code: params.code });
		}

		const { taken, storedBoxes: boxes } = result.value;
		session.flash('success', i18n.t('notices.recipe_taken_out'));
		session.flash('event', { name: 'recipe-take-out', data: { count: taken.length, boxes } });

		return response.redirect().toRoute('households.section', { section: 'recipes' });
	}
}
