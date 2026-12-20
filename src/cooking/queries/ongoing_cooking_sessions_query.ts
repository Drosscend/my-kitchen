import { inject } from '@adonisjs/core'
import { sql } from 'kysely'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'

export interface OngoingCookingSession {
  code: string
  recipeTitle: string
  currentStepIndex: number
  stepCount: number
  updatedAt: Date
}

/**
 * The sessions of a household that nobody closed, so any device of its
 * members can open them without the code.
 */
@inject()
export class OngoingCookingSessionsQuery {
  constructor(private readonly transactions: TransactionManager) {}

  async execute(householdId: HouseholdIdentifier): Promise<OngoingCookingSession[]> {
    return this.transactions
      .currentDatabase()
      .selectFrom('cooking_sessions')
      .select([
        'code',
        'updated_at as updatedAt',
        sql<string>`recipe->>'title'`.as('recipeTitle'),
        sql<number>`jsonb_array_length(recipe->'steps')`.as('stepCount'),
        sql<number>`(state->>'currentStepIndex')::int`.as('currentStepIndex'),
      ])
      .where('household_id', '=', householdId.toString())
      .where('expires_at', '>', new Date())
      .where(sql<boolean>`(state->>'closed')::boolean`, '=', false)
      .orderBy('updated_at', 'desc')
      .execute()
  }
}
