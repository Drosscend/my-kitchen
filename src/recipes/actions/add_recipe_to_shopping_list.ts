import { inject } from '@adonisjs/core'
import { err, type Result } from '#core/result'
import {
  AddShoppingItems,
  type AddShoppingItemsError,
  type ListedItems,
} from '#inventory/actions/add_shopping_items'
import { purchaseAmount } from '#recipes/domain/recipe_amount'
import { RecipeQuery } from '#recipes/queries/recipe_query'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { UserIdentifier } from '#identity/domain/user_identifier'
import type { RecipeNotFoundError } from '#recipes/domain/recipe'

export interface AddRecipeToShoppingListParams {
  householdId: HouseholdIdentifier
  /**
   * Whose shopping list gets the ingredients, until it moves to the
   * household.
   */
  userId: UserIdentifier
  recipeId: string
  /**
   * The refs of the ingredients to buy.
   */
  refs: string[]
}

export type AddRecipeToShoppingListResult = Result<
  ListedItems,
  RecipeNotFoundError | AddShoppingItemsError
>

@inject()
export class AddRecipeToShoppingList {
  constructor(
    private readonly recipes: RecipeQuery,
    private readonly addShoppingItems: AddShoppingItems
  ) {}

  async execute(params: AddRecipeToShoppingListParams): Promise<AddRecipeToShoppingListResult> {
    const recipe = await this.recipes.execute(params.householdId, params.recipeId)

    if (!recipe) {
      return err({ type: 'recipe_not_found' })
    }

    return this.addShoppingItems.execute({
      userId: params.userId,
      items: recipe.ingredients
        .filter((ingredient) => params.refs.includes(ingredient.ref))
        .map((ingredient) => ({
          name: ingredient.name,
          amount: purchaseAmount(ingredient.amount, ingredient.unit) ?? undefined,
        })),
    })
  }
}
