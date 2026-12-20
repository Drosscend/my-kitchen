import { inject } from '@adonisjs/core'
import OngoingCookingSessionTransformer from '#app/cooking/transformers/ongoing_cooking_session_transformer'
import RecipeSummaryTransformer from '#app/recipes/transformers/recipe_summary_transformer'
import { OngoingCookingSessionsQuery } from '#cooking/queries/ongoing_cooking_sessions_query'
import { RecipeLibraryQuery } from '#recipes/queries/recipe_library_query'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class RecipeLibraryController {
  constructor(
    private readonly library: RecipeLibraryQuery,
    private readonly ongoingSessions: OngoingCookingSessionsQuery
  ) {}

  async render({ inertia, auth, householdId }: HttpContext) {
    const [recipes, sessions] = await Promise.all([
      this.library.execute(householdId),
      this.ongoingSessions.execute(householdId, auth.getUserOrFail().getIdentifier()),
    ])

    return inertia.render('recipes/index', {
      recipes: RecipeSummaryTransformer.transform(recipes),
      ongoingSessions: OngoingCookingSessionTransformer.transform(sessions),
    })
  }
}
