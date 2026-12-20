import { inject } from '@adonisjs/core'
import { sql } from 'kysely'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { UserIdentifier } from '#identity/domain/user_identifier'

export interface MemberHousehold {
  id: string
  name: string
  /**
   * The household the account opened at sign-up.
   */
  isOwn: boolean
  memberCount: number
}

const memberCount = sql<number>`(
  select count(*)::int from household_members as members
  where members.household_id = households.id
)`

/**
 * The households a user belongs to, their own one first.
 */
@inject()
export class MemberHouseholdsQuery {
  constructor(private readonly transactions: TransactionManager) {}

  async execute(userId: UserIdentifier): Promise<MemberHousehold[]> {
    return this.transactions
      .currentDatabase()
      .selectFrom('households')
      .innerJoin('household_members', 'household_members.household_id', 'households.id')
      .select((eb) => [
        'households.id',
        'households.name',
        eb('households.creator_id', 'is not distinct from', userId.toString())
          .$castTo<boolean>()
          .as('isOwn'),
        memberCount.as('memberCount'),
      ])
      .where('household_members.user_id', '=', userId.toString())
      .orderBy('isOwn', 'desc')
      .orderBy('households.name')
      .orderBy('households.id')
      .execute()
  }
}
