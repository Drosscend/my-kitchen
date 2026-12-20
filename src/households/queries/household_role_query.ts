import { inject } from '@adonisjs/core'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { UserIdentifier } from '#identity/domain/user_identifier'

/**
 * The creator manages a household, every member manages its content.
 */
export type HouseholdRole = 'creator' | 'member'

/**
 * What a user may do in a household, read afresh on each request: null
 * for someone outside it.
 */
@inject()
export class HouseholdRoleQuery {
  constructor(private readonly transactions: TransactionManager) {}

  async execute(householdId: HouseholdIdentifier, userId: UserIdentifier) {
    const record = await this.transactions
      .currentDatabase()
      .selectFrom('household_members')
      .innerJoin('households', 'households.id', 'household_members.household_id')
      .select('households.creator_id as creatorId')
      .where('household_members.household_id', '=', householdId.toString())
      .where('household_members.user_id', '=', userId.toString())
      .executeTakeFirst()

    if (!record) {
      return null
    }

    return (record.creatorId === userId.toString() ? 'creator' : 'member') satisfies HouseholdRole
  }
}
