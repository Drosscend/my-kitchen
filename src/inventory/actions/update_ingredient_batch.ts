import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import {
  validateBatch,
  type BatchChanges,
  type BatchNotFoundError,
  type IngredientNotFoundError,
  type InvalidIngredientError,
} from '#inventory/domain/ingredient'
import { IngredientRepository } from '#inventory/repositories/ingredient_repository'
import { StockWriter, type StockChange } from '#inventory/services/stock_writer'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'

export interface UpdateIngredientBatchParams {
  householdId: HouseholdIdentifier
  id: string
  batchId: string
  changes: BatchChanges
}

export type UpdateIngredientBatchError =
  | IngredientNotFoundError
  | BatchNotFoundError
  | InvalidIngredientError
export type UpdateIngredientBatchResult = Result<StockChange, UpdateIngredientBatchError>

@inject()
export class UpdateIngredientBatch {
  constructor(
    private readonly ingredients: IngredientRepository,
    private readonly stock: StockWriter
  ) {}

  async execute(params: UpdateIngredientBatchParams): Promise<UpdateIngredientBatchResult> {
    const changes = validateBatch(params.changes)

    if (!changes.ok) {
      return err(changes.error)
    }

    const ingredient = await this.ingredients.findInHousehold(params.householdId, params.id)

    if (!ingredient) {
      return err({ type: 'ingredient_not_found' })
    }

    const updated = ingredient.withBatchChanges(params.batchId, changes.value, new Date())

    if (!updated.ok) {
      return updated
    }

    return ok(await this.stock.save(ingredient, updated.value))
  }
}
