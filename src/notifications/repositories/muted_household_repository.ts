import { inject } from '@adonisjs/core'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { UserIdentifier } from '#identity/domain/user_identifier'

/**
 * The households whose expiry alerts a member turned off. Leaving one
 * forgets it.
 */
@inject()
export class MutedHouseholdRepository {
  constructor(private readonly transactions: TransactionManager) {}

  async mute(userId: UserIdentifier, householdId: HouseholdIdentifier) {
    await this.transactions
      .currentDatabase()
      .insertInto('muted_households')
      .values({ user_id: userId.toString(), household_id: householdId.toString() })
      .onConflict((conflict) => conflict.columns(['user_id', 'household_id']).doNothing())
      .execute()
  }

  async unmute(userId: UserIdentifier, householdId: HouseholdIdentifier) {
    await this.transactions
      .currentDatabase()
      .deleteFrom('muted_households')
      .where('user_id', '=', userId.toString())
      .where('household_id', '=', householdId.toString())
      .execute()
  }
}
