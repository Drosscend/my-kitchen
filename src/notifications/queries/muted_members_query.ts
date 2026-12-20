import { inject } from '@adonisjs/core'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'

/**
 * The ids of the members who turned off the alerts of a household.
 */
@inject()
export class MutedMembersQuery {
  constructor(private readonly transactions: TransactionManager) {}

  async execute(householdId: HouseholdIdentifier): Promise<Set<string>> {
    const records = await this.transactions
      .currentDatabase()
      .selectFrom('muted_households')
      .select('user_id')
      .where('household_id', '=', householdId.toString())
      .execute()

    return new Set(records.map(({ user_id: userId }) => userId))
  }
}
