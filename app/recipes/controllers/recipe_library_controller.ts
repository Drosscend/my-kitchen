import { inject } from '@adonisjs/core';
import OngoingCookingSessionTransformer from '#app/cooking/transformers/ongoing_cooking_session_transformer';
import RecipeSummaryTransformer from '#app/recipes/transformers/recipe_summary_transformer';
import { OngoingCookingSessionsQuery } from '#cooking/queries/ongoing_cooking_sessions_query';
import { RecipeLibraryQuery } from '#recipes/queries/recipe_library_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RecipeLibraryController {
	constructor(
		private readonly library: RecipeLibraryQuery,
		private readonly ongoingSessions: OngoingCookingSessionsQuery,
	) {}

	async render({ inertia, response, auth, householdId }: HttpContext) {
		const user = auth.getUserOrFail();

		const [recipes, sessions] = await Promise.all([
			this.library.execute(user, householdId),
			this.ongoingSessions.execute(user, householdId),
		]);

		if (!recipes || !sessions) {
			response.status(404);

			return inertia.render('errors/not_found', {});
		}

		return inertia.render('recipes/index', {
			recipes: RecipeSummaryTransformer.transform(recipes),
			ongoingSessions: OngoingCookingSessionTransformer.transform(sessions),
		});
	}
}
