import { inject } from '@adonisjs/core'
import { IngredientRepository } from '#inventory/repositories/ingredient_repository'
import { TransactionManager } from '#shared/services/transaction_manager'
import { ShoppingItem } from '#shopping/domain/shopping_item'
import { ShoppingItemRepository } from '#shopping/repositories/shopping_item_repository'
import type { Ingredient } from '#inventory/domain/ingredient'

export interface StockChange {
  ingredient: Ingredient
  /**
   * The item the change put on the shopping list, if any.
   */
  listed: ShoppingItem | null
}

/**
 * Persists an ingredient whose stock may have gone down: one that just ran
 * out, or fell under its threshold, joins the shopping list.
 */
@inject()
export class StockWriter {
  constructor(
    private readonly ingredients: IngredientRepository,
    private readonly shoppingItems: ShoppingItemRepository,
    private readonly transactions: TransactionManager
  ) {}

  async save(before: Ingredient, after: Ingredient): Promise<StockChange> {
    return this.transactions.run(async () => {
      await this.ingredients.update(after)

      if (!after.ranOutSince(before)) {
        return { ingredient: after, listed: null }
      }

      const item = ShoppingItem.forProduct(after.userId, after)
      const added = await this.shoppingItems.insertUnlessListed(item)
      return { ingredient: after, listed: added ? item : null }
    })
  }
}
