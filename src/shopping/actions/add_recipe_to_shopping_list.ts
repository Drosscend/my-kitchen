import { inject } from '@adonisjs/core'
import { err, type Result } from '#core/result'
import { RecipeQuery } from '#recipes/queries/recipe_query'
import {
  AddShoppingItems,
  type AddShoppingItemsError,
  type ListedItems,
} from '#shopping/actions/add_shopping_items'
import { purchaseAmount } from '#shopping/domain/recipe_amount'
import type { UserIdentifier } from '#identity/domain/user_identifier'
import type { RecipeNotFoundError } from '#recipes/domain/recipe'

export interface AddRecipeToShoppingListParams {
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
    const recipe = await this.recipes.execute(params.userId, params.recipeId)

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
