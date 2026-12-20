import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import { HouseholdInvitationRepository } from '#households/repositories/household_invitation_repository'
import { HouseholdRepository } from '#households/repositories/household_repository'
import type { NotCreatorError } from '#households/domain/household'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { InvitationNotFoundError } from '#households/domain/household_invitation'
import type { UserIdentifier } from '#identity/domain/user_identifier'

export interface CancelInvitationParams {
  householdId: HouseholdIdentifier
  actorId: UserIdentifier
  invitationId: string
}

export type CancelInvitationResult = Result<void, NotCreatorError | InvitationNotFoundError>

@inject()
export class CancelInvitation {
  constructor(
    private readonly households: HouseholdRepository,
    private readonly invitations: HouseholdInvitationRepository
  ) {}

  async execute(params: CancelInvitationParams): Promise<CancelInvitationResult> {
    const household = await this.households.find(params.householdId)

    if (household?.creatorId !== params.actorId.toString()) {
      return err({ type: 'not_creator' })
    }

    const isDeleted = await this.invitations.deleteFromHousehold(
      params.householdId,
      params.invitationId
    )

    return isDeleted ? ok(undefined) : err({ type: 'invitation_not_found' })
  }
}
