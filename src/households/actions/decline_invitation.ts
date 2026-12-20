import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import { HouseholdInvitationRepository } from '#households/repositories/household_invitation_repository'
import type { InvitationNotFoundError } from '#households/domain/household_invitation'
import type { User } from '#identity/domain/user'

export interface DeclineInvitationParams {
  user: User
  invitationId: string
}

export type DeclineInvitationResult = Result<void, InvitationNotFoundError>

/**
 * Ends an invitation sent to the address of the user.
 */
@inject()
export class DeclineInvitation {
  constructor(private readonly invitations: HouseholdInvitationRepository) {}

  async execute(params: DeclineInvitationParams): Promise<DeclineInvitationResult> {
    const invitation = await this.invitations.findValidForEmail(
      params.invitationId,
      params.user.email,
      new Date()
    )

    if (!invitation) {
      return err({ type: 'invitation_not_found' })
    }

    await this.invitations.delete(invitation.id)
    return ok(undefined)
  }
}
