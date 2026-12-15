import { inject } from '@adonisjs/core'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { UserIdentifier } from '#identity/domain/user_identifier'

export interface OAuthConnectionView {
  id: string
  clientName: string | null
  createdAt: Date
  lastUsedAt: Date | null
}

/**
 * The assistants a user authorized: one grant per approval, alive until
 * it expires or the user revokes it.
 */
@inject()
export class OAuthConnectionsQuery {
  constructor(private readonly transactions: TransactionManager) {}

  async execute(userId: UserIdentifier): Promise<OAuthConnectionView[]> {
    return this.transactions
      .currentDatabase()
      .selectFrom('oauth_models')
      .select([
        'id',
        'client_name as clientName',
        'created_at as createdAt',
        'last_used_at as lastUsedAt',
      ])
      .where('kind', '=', 'Grant')
      .where('account_id', '=', userId.toString())
      .where((eb) => eb.or([eb('expires_at', 'is', null), eb('expires_at', '>', new Date())]))
      .orderBy('created_at', 'desc')
      .execute()
  }
}
