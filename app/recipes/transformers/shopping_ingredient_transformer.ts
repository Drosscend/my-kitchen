import { BaseTransformer } from '@adonisjs/core/transformers'
import type { RecipeShoppingView } from '#recipes/queries/recipe_shopping_query'

export default class ShoppingIngredientTransformer extends BaseTransformer<RecipeShoppingView> {
  toObject() {
    return this.pick(this.resource, ['ref', 'name', 'amount', 'unit', 'status'])
  }
}
