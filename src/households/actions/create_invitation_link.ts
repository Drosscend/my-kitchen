import { inject } from '@adonisjs/core'
import { appUrl } from '#config/app'
import { err, ok, type Result } from '#core/result'
import {
  INVITATION_VALIDITY_DAYS,
  InvitationIdentifier,
  invitationPath,
} from '#households/domain/household_invitation'
import { HouseholdInvitationRepository } from '#households/repositories/household_invitation_repository'
import { HouseholdRepository } from '#households/repositories/household_repository'
import { generateSecureToken } from '#identity/domain/secure_token'
import { TransactionManager } from '#shared/services/transaction_manager'
import { addDays } from '#utils/dates'
import type { NotCreatorError } from '#households/domain/household'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { UserIdentifier } from '#identity/domain/user_identifier'

export interface CreateInvitationLinkParams {
  householdId: HouseholdIdentifier
  inviterId: UserIdentifier
}

/**
 * The address of the link, shown once: only its hash is kept.
 */
export type CreateInvitationLinkResult = Result<string, NotCreatorError>

/**
 * A link the creator hands out themselves, open to whoever holds it.
 */
@inject()
export class CreateInvitationLink {
  constructor(
    private readonly households: HouseholdRepository,
    private readonly invitations: HouseholdInvitationRepository,
    private readonly transactions: TransactionManager
  ) {}

  async execute(params: CreateInvitationLinkParams): Promise<CreateInvitationLinkResult> {
    const household = await this.households.find(params.householdId)

    if (!household || household.creatorId !== params.inviterId.toString()) {
      return err({ type: 'not_creator' })
    }

    const token = generateSecureToken()

    await this.transactions.run(() =>
      this.invitations.create({
        id: InvitationIdentifier.generate(),
        householdId: params.householdId,
        invitedById: params.inviterId,
        email: null,
        tokenHash: token.hash,
        expiresAt: addDays(new Date(), INVITATION_VALIDITY_DAYS),
      })
    )

    return ok(`${appUrl}${invitationPath(token.value)}`)
  }
}
