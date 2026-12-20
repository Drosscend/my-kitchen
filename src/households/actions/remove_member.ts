import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import { HouseholdRepository } from '#households/repositories/household_repository'
import { UserIdentifier } from '#identity/domain/user_identifier'
import type {
  CreatorStaysError,
  MemberNotFoundError,
  NotCreatorError,
} from '#households/domain/household'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'

export interface RemoveMemberParams {
  householdId: HouseholdIdentifier
  actorId: UserIdentifier
  memberId: string
}

export type RemoveMemberResult = Result<
  void,
  NotCreatorError | CreatorStaysError | MemberNotFoundError
>

/**
 * The creator removes a member, who leaves without taking anything.
 */
@inject()
export class RemoveMember {
  constructor(private readonly households: HouseholdRepository) {}

  async execute(params: RemoveMemberParams): Promise<RemoveMemberResult> {
    const household = await this.households.find(params.householdId)

    if (household?.creatorId !== params.actorId.toString()) {
      return err({ type: 'not_creator' })
    }

    if (params.memberId === household.creatorId) {
      return err({ type: 'creator_stays' })
    }

    const isRemoved = await this.households.removeMember(
      params.householdId,
      UserIdentifier.fromString(params.memberId)
    )

    return isRemoved ? ok(undefined) : err({ type: 'member_not_found' })
  }
}
