import { inject } from '@adonisjs/core'
import { ExpiryWarningRepository } from '#inventory/repositories/expiry_warning_repository'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { IngredientCategory } from '#inventory/domain/catalog'
import type { CustomWarningDays } from '#inventory/domain/expiry'

export interface UpdateExpiryWarningsParams {
  householdId: HouseholdIdentifier
  /**
   * The full set of custom days: a category left out, or a null day,
   * goes back to the catalog value.
   */
  warnings: (CustomWarningDays & { category: IngredientCategory })[]
}

@inject()
export class UpdateExpiryWarnings {
  constructor(
    private readonly warnings: ExpiryWarningRepository,
    private readonly transactions: TransactionManager
  ) {}

  async execute(params: UpdateExpiryWarningsParams) {
    await this.transactions.run(() => this.warnings.replace(params.householdId, params.warnings))
  }
}
