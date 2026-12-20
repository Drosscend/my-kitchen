import { inject } from '@adonisjs/core'
import { createId } from '@paralleldrive/cuid2'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import { HouseholdIdentifier } from '#households/domain/household_identifier'
import { Recipe } from '#recipes/domain/recipe'
import { RecipeIdentifier } from '#recipes/domain/recipe_identifier'
import { TransactionManager } from '#shared/services/transaction_manager'

/**
 * A recipe spans three tables: the Action calling `insert` or `replace`
 * owns the transaction that keeps them together.
 */
@inject()
export class RecipeRepository {
  constructor(private readonly transactions: TransactionManager) {}

  async insert(recipe: Recipe) {
    await this.transactions
      .currentDatabase()
      .insertInto('recipes')
      .values({
        id: recipe.id,
        household_id: recipe.householdId.toString(),
        title: recipe.title,
        description: recipe.description,
        base_servings: recipe.baseServings,
        notes: recipe.notes,
        created_at: recipe.createdAt,
        updated_at: recipe.updatedAt,
      })
      .execute()
    await this.#insertContent(recipe)
  }

  /**
   * Ingredients and steps are rewritten as a whole: a recipe is edited as
   * one document, never line by line.
   */
  async replace(recipe: Recipe) {
    const database = this.transactions.currentDatabase()

    await database
      .updateTable('recipes')
      .set({
        title: recipe.title,
        description: recipe.description,
        base_servings: recipe.baseServings,
        notes: recipe.notes,
        updated_at: recipe.updatedAt,
      })
      .where('id', '=', recipe.id)
      .where('household_id', '=', recipe.householdId.toString())
      .execute()
    await database.deleteFrom('recipe_ingredients').where('recipe_id', '=', recipe.id).execute()
    await database.deleteFrom('recipe_steps').where('recipe_id', '=', recipe.id).execute()
    await this.#insertContent(recipe)
  }

  async findInHousehold(householdId: HouseholdIdentifier, id: string) {
    const record = await this.transactions
      .currentDatabase()
      .selectFrom('recipes')
      .select((eb) => [
        'id',
        'household_id',
        'title',
        'description',
        'base_servings',
        'notes',
        'created_at',
        'updated_at',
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

    return record
      ? Recipe.create({
          id: RecipeIdentifier.fromString(record.id),
          householdId: HouseholdIdentifier.fromString(record.household_id),
          title: record.title,
          description: record.description,
          baseServings: record.base_servings,
          notes: record.notes,
          ingredients: record.ingredients,
          steps: record.steps,
          createdAt: record.created_at,
          updatedAt: record.updated_at,
        })
      : null
  }

  async delete(recipe: Recipe) {
    await this.transactions
      .currentDatabase()
      .deleteFrom('recipes')
      .where('id', '=', recipe.id)
      .where('household_id', '=', recipe.householdId.toString())
      .execute()
  }

  async #insertContent(recipe: Recipe) {
    const database = this.transactions.currentDatabase()

    if (recipe.ingredients.length > 0) {
      await database
        .insertInto('recipe_ingredients')
        .values(
          recipe.ingredients.map((ingredient, position) => ({
            id: createId(),
            recipe_id: recipe.id,
            position,
            ref: ingredient.ref,
            name: ingredient.name,
            amount: ingredient.amount,
            unit: ingredient.unit,
          }))
        )
        .execute()
    }

    if (recipe.steps.length > 0) {
      await database
        .insertInto('recipe_steps')
        .values(
          recipe.steps.map((step, position) => ({
            id: createId(),
            recipe_id: recipe.id,
            position,
            ref: step.ref,
            title: step.title,
            content: step.content,
            timer_seconds: step.timerSeconds,
          }))
        )
        .execute()
    }
  }
}
