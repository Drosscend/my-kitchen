import { inject } from '@adonisjs/core'
import emitter from '@adonisjs/core/services/emitter'
import { sessionExpiry, INITIAL_STATE } from '#cooking/domain/cooking_session'
import { CookingSessionRepository } from '#cooking/repositories/cooking_session_repository'
import { err, ok, type Result } from '#core/result'
import { RecipeQuery } from '#recipes/queries/recipe_query'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { UserIdentifier } from '#identity/domain/user_identifier'
import type { RecipeNotFoundError } from '#recipes/domain/recipe'

export interface StartCookingSessionParams {
  householdId: HouseholdIdentifier
  userId: UserIdentifier
  recipeId: string
  /**
   * The push endpoint of the browser starting the session, if it has one.
   */
  device: string | null
}

export interface CodeExhaustedError {
  type: 'code_exhausted'
}
export type StartCookingSessionResult = Result<string, RecipeNotFoundError | CodeExhaustedError>

/**
 * Freezes a recipe of the household under a fresh six digit code and
 * announces it to the other devices of whoever started it and to the
 * other members. Expired
 * sessions are swept on the way, the table never needs a separate cleanup.
 */
@inject()
export class StartCookingSession {
  constructor(
    private readonly recipes: RecipeQuery,
    private readonly sessions: CookingSessionRepository
  ) {}

  async execute(params: StartCookingSessionParams): Promise<StartCookingSessionResult> {
    const recipe = await this.recipes.execute(params.householdId, params.recipeId)

    if (!recipe) {
      return err({ type: 'recipe_not_found' })
    }

    const now = new Date()
    await this.sessions.deleteExpired(now)

    const code = await this.sessions.create({
      householdId: params.householdId,
      startedById: params.userId,
      recipe,
      state: INITIAL_STATE,
      expiresAt: sessionExpiry(now),
    })

    if (!code) {
      return err({ type: 'code_exhausted' })
    }

    await emitter.emit('cooking:started', {
      householdId: params.householdId,
      userId: params.userId,
      code,
      recipeTitle: recipe.title,
      device: params.device,
    })

    return ok(code)
  }
}
