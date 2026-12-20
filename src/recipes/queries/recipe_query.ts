import { inject } from '@adonisjs/core'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { RecipeIngredientProperties, RecipeStepProperties } from '#recipes/domain/recipe'

/**
 * The recipe as a document: what the page renders, what a cooking
 * session freezes, what the assistant reads.
 */
export interface RecipeView {
  id: string
  title: string
  description: string | null
  baseServings: number
  notes: string | null
  ingredients: RecipeIngredientProperties[]
  steps: RecipeStepProperties[]
}

@inject()
export class RecipeQuery {
  constructor(private readonly transactions: TransactionManager) {}

  async execute(householdId: HouseholdIdentifier, id: string): Promise<RecipeView | null> {
    const record = await this.transactions
      .currentDatabase()
      .selectFrom('recipes')
      .select((eb) => [
        'id',
        'title',
        'description',
        'base_servings as baseServings',
        'notes',
        jsonArrayFrom(
          eb
            .selectFrom('recipe_ingredients')
            .select(['ref', 'name', 'amount', 'unit'])
            .whereRef('recipe_ingredients.recipe_id', '=', 'recipes.id')
            .orderBy('position')
        ).as('ingredients'),
        jsonArrayFrom(
          eb
            .selectFrom('recipe_steps')
            .select(['ref', 'title', 'content', 'timer_seconds as timerSeconds'])
            .whereRef('recipe_steps.recipe_id', '=', 'recipes.id')
            .orderBy('position')
        ).as('steps'),
      ])
      .where('household_id', '=', householdId.toString())
      .where('id', '=', id)
      .executeTakeFirst()

    return record ?? null
  }
}
