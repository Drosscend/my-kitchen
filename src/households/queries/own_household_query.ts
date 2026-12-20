import { inject } from '@adonisjs/core'
import { HouseholdIdentifier } from '#households/domain/household_identifier'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { UserIdentifier } from '#identity/domain/user_identifier'

/**
 * The household an account opened at sign-up. Its creator can never be
 * removed from it, so every account has one.
 */
@inject()
export class OwnHouseholdQuery {
  constructor(private readonly transactions: TransactionManager) {}

  async execute(userId: UserIdentifier) {
    const household = await this.transactions
      .currentDatabase()
      .selectFrom('households')
      .innerJoin('household_members', 'household_members.household_id', 'households.id')
      .select('households.id')
      .where('households.creator_id', '=', userId.toString())
      .where('household_members.user_id', '=', userId.toString())
      .orderBy('households.created_at')
      .executeTakeFirstOrThrow()

    return HouseholdIdentifier.fromString(household.id)
  }
}
