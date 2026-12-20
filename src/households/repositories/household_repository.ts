import { inject } from '@adonisjs/core'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { UserIdentifier } from '#identity/domain/user_identifier'

interface CreateHouseholdPayload {
  id: HouseholdIdentifier
  name: string
  creatorId: UserIdentifier
}

/**
 * A household spans two tables: the Action calling `create` owns the
 * transaction that keeps them together.
 */
@inject()
export class HouseholdRepository {
  constructor(private readonly transactions: TransactionManager) {}

  async create(payload: CreateHouseholdPayload) {
    const database = this.transactions.currentDatabase()

    await database
      .insertInto('households')
      .values({
        id: payload.id.toString(),
        name: payload.name,
        creator_id: payload.creatorId.toString(),
      })
      .execute()
    await database
      .insertInto('household_members')
      .values({ household_id: payload.id.toString(), user_id: payload.creatorId.toString() })
      .execute()
  }

  async deleteWithoutMembers() {
    await this.transactions
      .currentDatabase()
      .deleteFrom('households')
      .where(({ not, exists, selectFrom }) =>
        not(
          exists(
            selectFrom('household_members')
              .select('household_members.user_id')
              .whereRef('household_members.household_id', '=', 'households.id')
          )
        )
      )
      .execute()
  }
}
