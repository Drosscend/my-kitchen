import { inject } from '@adonisjs/core'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { IngredientCategory } from '#inventory/domain/catalog'
import type { CustomWarningDays } from '#inventory/domain/expiry'

@inject()
export class ExpiryWarningRepository {
  constructor(private readonly transactions: TransactionManager) {}

  /**
   * Replaces every custom day of the household; a category without any is not
   * stored.
   */
  async replace(
    householdId: HouseholdIdentifier,
    warnings: (CustomWarningDays & { category: IngredientCategory })[]
  ) {
    const database = this.transactions.currentDatabase()
    const rows = warnings
      .filter((warning) => warning.perishable !== null || warning.shelfStable !== null)
      .map((warning) => ({
        household_id: householdId.toString(),
        category: warning.category,
        perishable_days: warning.perishable,
        shelf_stable_days: warning.shelfStable,
      }))

    await database
      .deleteFrom('expiry_warnings')
      .where('household_id', '=', householdId.toString())
      .execute()

    if (rows.length > 0) {
      await database.insertInto('expiry_warnings').values(rows).execute()
    }
  }
}
