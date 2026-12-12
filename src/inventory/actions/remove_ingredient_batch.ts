import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import { IngredientRepository } from '#inventory/repositories/ingredient_repository'
import { StockWriter, type StockChange } from '#inventory/services/stock_writer'
import type { UserIdentifier } from '#identity/domain/user_identifier'
import type { BatchNotFoundError, IngredientNotFoundError } from '#inventory/domain/ingredient'

export interface RemoveIngredientBatchParams {
  userId: UserIdentifier
  id: string
  batchId: string
}

export type RemoveIngredientBatchError = IngredientNotFoundError | BatchNotFoundError
export type RemoveIngredientBatchResult = Result<StockChange, RemoveIngredientBatchError>

@inject()
export class RemoveIngredientBatch {
  constructor(
    private readonly ingredients: IngredientRepository,
    private readonly stock: StockWriter
  ) {}

  async execute(params: RemoveIngredientBatchParams): Promise<RemoveIngredientBatchResult> {
    const ingredient = await this.ingredients.findForUser(params.userId, params.id)

    if (!ingredient) {
      return err({ type: 'ingredient_not_found' })
    }

    const updated = ingredient.withoutBatch(params.batchId, new Date())

    if (!updated.ok) {
      return updated
    }

    return ok(await this.stock.save(ingredient, updated.value))
  }
}
