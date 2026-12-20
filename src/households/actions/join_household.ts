import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import { HouseholdIdentifier } from '#households/domain/household_identifier'
import { HouseholdInvitationRepository } from '#households/repositories/household_invitation_repository'
import { HouseholdRepository } from '#households/repositories/household_repository'
import { hashSecureToken } from '#identity/domain/secure_token'
import { TransactionManager } from '#shared/services/transaction_manager'
import type {
  InvitationNotFoundError,
  UnverifiedEmailError,
} from '#households/domain/household_invitation'
import type { User } from '#identity/domain/user'

/**
 * The link of an invitation, or, from the account page of its address,
 * the id of one sent by mail.
 */
export type JoinHouseholdParams = { user: User } & ({ token: string } | { invitationId: string })

export type JoinHouseholdResult = Result<
  HouseholdIdentifier,
  InvitationNotFoundError | UnverifiedEmailError
>

/**
 * Joins the household of a valid invitation. A link stays open to others
 * until it expires; one sent to the address of the user ends with it.
 */
@inject()
export class JoinHousehold {
  constructor(
    private readonly households: HouseholdRepository,
    private readonly invitations: HouseholdInvitationRepository,
    private readonly transactions: TransactionManager
  ) {}

  async execute(params: JoinHouseholdParams): Promise<JoinHouseholdResult> {
    if (!params.user.isEmailVerified) {
      return err({ type: 'unverified_email' })
    }

    const now = new Date()
    const invitation =
      'token' in params
        ? await this.invitations.findValidByTokenHash(hashSecureToken(params.token), now)
        : await this.invitations.findValidForEmail(params.invitationId, params.user.email, now)

    if (!invitation) {
      return err({ type: 'invitation_not_found' })
    }

    const householdId = HouseholdIdentifier.fromString(invitation.householdId)

    await this.transactions.run(async () => {
      await this.households.addMember(householdId, params.user.getIdentifier())

      if (invitation.email === params.user.email) {
        await this.invitations.delete(invitation.id)
      }
    })

    return ok(householdId)
  }
}
