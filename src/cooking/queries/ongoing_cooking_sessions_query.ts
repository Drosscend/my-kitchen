import { inject } from '@adonisjs/core'
import { sql } from 'kysely'
import { UserIdentifier } from '#identity/domain/user_identifier'
import { UserProfilesQuery } from '#identity/queries/user_profiles_query'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'

export interface OngoingCookingSession {
  code: string
  recipeTitle: string
  currentStepIndex: number
  stepCount: number
  updatedAt: Date
  /**
   * The first name of the member who started it, null when it is the
   * viewer or an account since deleted.
   */
  startedBy: string | null
}

/**
 * The sessions of a household that nobody closed, so any device of its
 * members can open them without the code.
 */
@inject()
export class OngoingCookingSessionsQuery {
  constructor(
    private readonly transactions: TransactionManager,
    private readonly profiles: UserProfilesQuery
  ) {}

  async execute(
    householdId: HouseholdIdentifier,
    viewerId: UserIdentifier
  ): Promise<OngoingCookingSession[]> {
    const sessions = await this.transactions
      .currentDatabase()
      .selectFrom('cooking_sessions')
      .select([
        'code',
        'updated_at as updatedAt',
        'started_by_id as startedById',
        sql<string>`recipe->>'title'`.as('recipeTitle'),
        sql<number>`jsonb_array_length(recipe->'steps')`.as('stepCount'),
        sql<number>`(state->>'currentStepIndex')::int`.as('currentStepIndex'),
      ])
      .where('household_id', '=', householdId.toString())
      .where('expires_at', '>', new Date())
      .where(sql<boolean>`(state->>'closed')::boolean`, '=', false)
      .orderBy('updated_at', 'desc')
      .execute()
    const others = new Set(
      sessions.flatMap(({ startedById }) =>
        startedById && startedById !== viewerId.toString() ? [startedById] : []
      )
    )
    const profiles = await this.profiles.execute(
      [...others].map((id) => UserIdentifier.fromString(id))
    )

    return sessions.map(({ startedById, ...session }) => ({
      ...session,
      startedBy: startedById ? (profiles.get(startedById)?.name ?? null) : null,
    }))
  }
}
