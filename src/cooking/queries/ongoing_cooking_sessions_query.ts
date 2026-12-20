import { inject } from '@adonisjs/core'
import { sql } from 'kysely'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { UserIdentifier } from '#identity/domain/user_identifier'

export interface OngoingCookingSession {
  code: string
  recipeTitle: string
  currentStepIndex: number
  stepCount: number
  updatedAt: Date
}

/**
 * The sessions an account started and nobody closed, so another of its
 * devices can open them without the code.
 */
@inject()
export class OngoingCookingSessionsQuery {
  constructor(private readonly transactions: TransactionManager) {}

  async execute(userId: UserIdentifier): Promise<OngoingCookingSession[]> {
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
      .where('user_id', '=', userId.toString())
      .where('expires_at', '>', new Date())
      .where(sql<boolean>`(state->>'closed')::boolean`, '=', false)
      .orderBy('updated_at', 'desc')
      .execute()
  }
}
