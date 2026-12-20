import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import {
  validateHouseholdName,
  type InvalidHouseholdNameError,
  type NotCreatorError,
} from '#households/domain/household'
import { HouseholdRepository } from '#households/repositories/household_repository'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { UserIdentifier } from '#identity/domain/user_identifier'

export interface RenameHouseholdParams {
  householdId: HouseholdIdentifier
  actorId: UserIdentifier
  name: string
}

export type RenameHouseholdResult = Result<void, NotCreatorError | InvalidHouseholdNameError>

@inject()
export class RenameHousehold {
  constructor(private readonly households: HouseholdRepository) {}

  async execute(params: RenameHouseholdParams): Promise<RenameHouseholdResult> {
    const household = await this.households.find(params.householdId)

    if (household?.creatorId !== params.actorId.toString()) {
      return err({ type: 'not_creator' })
    }

    const name = validateHouseholdName(params.name)

    if (!name.ok) {
      return err(name.error)
    }

    await this.households.rename(params.householdId, name.value)
    return ok(undefined)
  }
}
