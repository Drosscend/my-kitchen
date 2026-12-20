import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import {
  validateName,
  validateQuantity,
  type IngredientChanges,
  type IngredientNotFoundError,
  type InvalidIngredientError,
} from '#inventory/domain/ingredient'
import { IngredientRepository } from '#inventory/repositories/ingredient_repository'
import { StockWriter, type StockChange } from '#inventory/services/stock_writer'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'

export interface UpdateIngredientParams {
  householdId: HouseholdIdentifier
  id: string
  changes: IngredientChanges & { quantity?: number }
}

export type UpdateIngredientError = IngredientNotFoundError | InvalidIngredientError
export type UpdateIngredientResult = Result<StockChange, UpdateIngredientError>

@inject()
export class UpdateIngredient {
  constructor(
    private readonly ingredients: IngredientRepository,
    private readonly stock: StockWriter
  ) {}

  async execute(params: UpdateIngredientParams): Promise<UpdateIngredientResult> {
    const { quantity: requestedQuantity, ...changes } = params.changes

    if (changes.name !== undefined) {
      const name = validateName(changes.name)

      if (!name.ok) {
        return err(name.error)
      }

      changes.name = name.value
    }

    if (changes.lowStockThreshold !== undefined) {
      const lowStockThreshold = validateQuantity(changes.lowStockThreshold)

      if (!lowStockThreshold.ok) {
        return err(lowStockThreshold.error)
      }
    }

    const quantity = requestedQuantity === undefined ? null : validateQuantity(requestedQuantity)

    if (quantity && !quantity.ok) {
      return err(quantity.error)
    }

    const ingredient = await this.ingredients.findInHousehold(params.householdId, params.id)

    if (!ingredient) {
      return err({ type: 'ingredient_not_found' })
    }

    const now = new Date()
    const changed = ingredient.with(changes, now)
    const updated = quantity ? changed.withQuantity(quantity.value, now) : changed
    return ok(await this.stock.save(ingredient, updated))
  }
}
