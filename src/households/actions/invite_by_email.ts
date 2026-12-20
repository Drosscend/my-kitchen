import { inject } from '@adonisjs/core'
import mail from '@adonisjs/mail/services/main'
import { appUrl } from '#config/app'
import { err, ok, type Result } from '#core/result'
import {
  INVITATION_VALIDITY_DAYS,
  InvitationIdentifier,
  invitationPath,
} from '#households/domain/household_invitation'
import HouseholdInvitationMail from '#households/mails/household_invitation_mail'
import { HouseholdInvitationRepository } from '#households/repositories/household_invitation_repository'
import { HouseholdRepository } from '#households/repositories/household_repository'
import { EmailAddress, type InvalidEmailAddressError } from '#identity/domain/email_address'
import { generateSecureToken } from '#identity/domain/secure_token'
import { TransactionManager } from '#shared/services/transaction_manager'
import { addDays } from '#utils/dates'
import type { NotCreatorError } from '#households/domain/household'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { User } from '#identity/domain/user'

export interface InviteByEmailParams {
  householdId: HouseholdIdentifier
  inviter: User
  email: string
}

export type InviteByEmailResult = Result<void, NotCreatorError | InvalidEmailAddressError>

/**
 * Mails a link to the household, whether the address has an account or
 * not: the creator never learns which addresses are signed up.
 */
@inject()
export class InviteByEmail {
  constructor(
    private readonly households: HouseholdRepository,
    private readonly invitations: HouseholdInvitationRepository,
    private readonly transactions: TransactionManager
  ) {}

  async execute(params: InviteByEmailParams): Promise<InviteByEmailResult> {
    const household = await this.households.find(params.householdId)

    if (!household || household.creatorId !== params.inviter.id) {
      return err({ type: 'not_creator' })
    }

    const email = EmailAddress.create(params.email)

    if (!email.ok) {
      return err(email.error)
    }

    const token = generateSecureToken()

    await this.transactions.run(() =>
      this.invitations.create({
        id: InvitationIdentifier.generate(),
        householdId: params.householdId,
        invitedById: params.inviter.getIdentifier(),
        email: email.value,
        tokenHash: token.hash,
        expiresAt: addDays(new Date(), INVITATION_VALIDITY_DAYS),
      })
    )

    await mail.sendLater(
      new HouseholdInvitationMail(
        email.value.toString(),
        params.inviter.name,
        household.name,
        `${appUrl}${invitationPath(token.value)}`
      )
    )

    return ok(undefined)
  }
}
