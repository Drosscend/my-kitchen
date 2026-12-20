import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import { IngredientRepository } from '#inventory/repositories/ingredient_repository'
import { StockWriter, type StockChange } from '#inventory/services/stock_writer'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { Ingredient, IngredientNotFoundError } from '#inventory/domain/ingredient'

export interface ConsumeIngredientsParams {
  householdId: HouseholdIdentifier
  items: { id: string; quantity: number }[]
}

export type ConsumedIngredientNotFoundError = IngredientNotFoundError & { id: string }
export type ConsumeIngredientsResult = Result<StockChange[], ConsumedIngredientNotFoundError>

/**
 * What a recipe used, taken off the shelves in one go: nothing changes
 * when one of the ingredients is unknown.
 */
@inject()
export class ConsumeIngredients {
  constructor(
    private readonly ingredients: IngredientRepository,
    private readonly stock: StockWriter,
    private readonly transactions: TransactionManager
  ) {}

  async execute(params: ConsumeIngredientsParams): Promise<ConsumeIngredientsResult> {
    const now = new Date()
    const changes = new Map<string, { before: Ingredient; after: Ingredient }>()

    for (const item of params.items) {
      const change = changes.get(item.id)
      const before =
        change?.before ?? (await this.ingredients.findInHousehold(params.householdId, item.id))

      if (!before) {
        return err({ type: 'ingredient_not_found', id: item.id })
      }

      const after = (change?.after ?? before).adjustedBy(-Math.abs(item.quantity), now)
      changes.set(item.id, { before, after })
    }

    return this.transactions.run(async () => {
      const consumed: StockChange[] = []

      for (const { before, after } of changes.values()) {
        consumed.push(await this.stock.save(before, after))
      }

      return ok(consumed)
    })
  }
}
