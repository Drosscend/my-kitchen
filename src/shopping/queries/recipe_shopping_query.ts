import { inject } from '@adonisjs/core'
import { findProduct } from '#inventory/domain/pantry_product'
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query'
import { ShoppingItemRepository } from '#shopping/repositories/shopping_item_repository'
import type { UserIdentifier } from '#identity/domain/user_identifier'
import type { RecipeIngredientProperties } from '#recipes/domain/recipe'

export interface RecipeShoppingView extends RecipeIngredientProperties {
  status: 'listed' | 'in_stock' | 'missing'
}

/**
 * What the pantry and the shopping list already hold of a recipe, by name:
 * quantities are not compared.
 */
@inject()
export class RecipeShoppingQuery {
  constructor(
    private readonly shoppingItems: ShoppingItemRepository,
    private readonly pantryProducts: PantryProductsQuery
  ) {}

  async execute(
    userId: UserIdentifier,
    ingredients: RecipeIngredientProperties[]
  ): Promise<RecipeShoppingView[]> {
    const [items, products] = await Promise.all([
      this.shoppingItems.listForUser(userId),
      this.pantryProducts.execute(userId),
    ])
    const inStock = products.filter((product) => product.quantity > 0)

    return ingredients.map((ingredient) => ({
      ...ingredient,
      status: findProduct(items, ingredient.name)
        ? 'listed'
        : findProduct(inStock, ingredient.name)
          ? 'in_stock'
          : 'missing',
    }))
  }
}
