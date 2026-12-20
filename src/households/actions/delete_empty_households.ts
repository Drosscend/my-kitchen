import { inject } from '@adonisjs/core'
import { HouseholdRepository } from '#households/repositories/household_repository'

/**
 * A household nobody belongs to any more goes, with everything it owns.
 */
@inject()
export class DeleteEmptyHouseholds {
  constructor(private readonly households: HouseholdRepository) {}

  async execute() {
    await this.households.deleteWithoutMembers()
  }
}
