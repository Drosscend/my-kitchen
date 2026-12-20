import { inject } from '@adonisjs/core'
import { defaultHouseholdName } from '#households/domain/household'
import { HouseholdIdentifier } from '#households/domain/household_identifier'
import { HouseholdRepository } from '#households/repositories/household_repository'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { User } from '#identity/domain/user'

export interface CreateHouseholdParams {
  creator: User
}

/**
 * Opens a household with its creator as its only member.
 */
@inject()
export class CreateHousehold {
  constructor(
    private readonly households: HouseholdRepository,
    private readonly transactions: TransactionManager
  ) {}

  async execute(params: CreateHouseholdParams) {
    const id = HouseholdIdentifier.generate()

    await this.transactions.run(() =>
      this.households.create({
        id,
        name: defaultHouseholdName(params.creator.name),
        creatorId: params.creator.getIdentifier(),
      })
    )

    return id
  }
}
