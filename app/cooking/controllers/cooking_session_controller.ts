import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import CookedRecipeTransformer from '#app/cooking/transformers/cooked_recipe_transformer';
import CookingSessionTransformer from '#app/cooking/transformers/cooking_session_transformer';
import CatalogTransformer from '#app/inventory/transformers/catalog_transformer';
import { CookedRecipeQuery } from '#cooking/queries/cooked_recipe_query';
import { CookingSessionQuery } from '#cooking/queries/cooking_session_query';
import { catalogOptions } from '#inventory/domain/catalog';

@inject()
export default class CookingSessionController {
	constructor(
		private readonly cookingSessions: CookingSessionQuery,
		private readonly cookedRecipes: CookedRecipeQuery,
	) {}

	async render({ inertia, params, auth }: HttpContext) {
		const session = await this.cookingSessions.execute({ code: params.code });

		if (!session) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		const cookedRecipe = auth.user ? await this.cookedRecipes.execute(auth.user, { code: params.code }) : null;

		return inertia.render('cook/show', {
			session: CookingSessionTransformer.transform(session),
			cookedRecipe: cookedRecipe && CookedRecipeTransformer.transform(cookedRecipe),
			catalog: CatalogTransformer.transform(catalogOptions()),
		});
	}
}
