import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import {
  validateRecipeContent,
  type InvalidRecipeError,
  type Recipe,
  type RecipeContentInput,
  type RecipeNotFoundError,
} from '#recipes/domain/recipe'
import { RecipeRepository } from '#recipes/repositories/recipe_repository'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'

export interface UpdateRecipeParams {
  householdId: HouseholdIdentifier
  id: string
  content: RecipeContentInput
}

export type UpdateRecipeError = RecipeNotFoundError | InvalidRecipeError
export type UpdateRecipeResult = Result<Recipe, UpdateRecipeError>

@inject()
export class UpdateRecipe {
  constructor(
    private readonly recipes: RecipeRepository,
    private readonly transactions: TransactionManager
  ) {}

  async execute(params: UpdateRecipeParams): Promise<UpdateRecipeResult> {
    const content = validateRecipeContent(params.content)

    if (!content.ok) {
      return err(content.error)
    }

    return this.transactions.run(async () => {
      const recipe = await this.recipes.findInHousehold(params.householdId, params.id)

      if (!recipe) {
        return err({ type: 'recipe_not_found' })
      }

      const updated = recipe.withContent(content.value, new Date())
      await this.recipes.replace(updated)
      return ok(updated)
    })
  }
}
