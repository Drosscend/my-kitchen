import { inject } from '@adonisjs/core'
import { UserIdentifier } from '#identity/domain/user_identifier'
import { UserProfilesQuery } from '#identity/queries/user_profiles_query'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { User } from '#identity/domain/user'

export interface ReceivedInvitation {
  id: string
  householdName: string
  inviterName: string
  expiresAt: Date
}

/**
 * The invitations mailed to the address of a user, waiting on their
 * account page, for households they are not in yet.
 */
@inject()
export class ReceivedInvitationsQuery {
  constructor(
    private readonly transactions: TransactionManager,
    private readonly profiles: UserProfilesQuery
  ) {}

  async execute(user: User): Promise<ReceivedInvitation[]> {
    const invitations = await this.transactions
      .currentDatabase()
      .selectFrom('household_invitations')
      .innerJoin('households', 'households.id', 'household_invitations.household_id')
      .select([
        'household_invitations.id',
        'households.name as householdName',
        'household_invitations.invited_by_id as invitedById',
        'household_invitations.expires_at as expiresAt',
      ])
      .where('household_invitations.email', '=', user.email)
      .where('household_invitations.expires_at', '>', new Date())
      .where(({ not, exists, selectFrom }) =>
        not(
          exists(
            selectFrom('household_members')
              .select('household_members.user_id')
              .whereRef('household_members.household_id', '=', 'households.id')
              .where('household_members.user_id', '=', user.id)
          )
        )
      )
      .orderBy('household_invitations.created_at')
      .orderBy('household_invitations.id')
      .execute()
    const profiles = await this.profiles.execute(
      invitations.map(({ invitedById }) => UserIdentifier.fromString(invitedById))
    )

    return invitations.map(({ invitedById, expiresAt, ...invitation }) => ({
      ...invitation,
      inviterName: profiles.get(invitedById)?.name ?? '',
      expiresAt: new Date(expiresAt),
    }))
  }
}
