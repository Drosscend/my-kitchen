import { inject } from '@adonisjs/core'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { UserIdentifier } from '#identity/domain/user_identifier'

export interface UserProfile {
  name: string
  email: string
}

/**
 * The first name and address of each account, by its id, for the pages
 * that show who else shares a kitchen.
 */
@inject()
export class UserProfilesQuery {
  constructor(private readonly transactions: TransactionManager) {}

  async execute(ids: UserIdentifier[]): Promise<Map<string, UserProfile>> {
    if (ids.length === 0) {
      return new Map()
    }

    const records = await this.transactions
      .currentDatabase()
      .selectFrom('users')
      .select(['id', 'name', 'email'])
      .where(
        'id',
        'in',
        ids.map((id) => id.toString())
      )
      .execute()

    return new Map(records.map(({ id, name, email }) => [id, { name, email }]))
  }
}
