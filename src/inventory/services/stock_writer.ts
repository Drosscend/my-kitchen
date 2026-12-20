import { inject } from '@adonisjs/core'
import { findProduct } from '#inventory/domain/pantry_product'
import { ShoppingItem } from '#inventory/domain/shopping_item'
import { IngredientRepository } from '#inventory/repositories/ingredient_repository'
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository'
import { TransactionManager } from '#shared/services/transaction_manager'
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

      const listed = await this.shoppingItems.listForHousehold(after.householdId)

      if (findProduct(listed, after.name, after.state)) {
        return { ingredient: after, listed: null }
      }

      const item = ShoppingItem.forProduct(after.householdId, after)
      const added = await this.shoppingItems.insertUnlessListed(item)
      return { ingredient: after, listed: added ? item : null }
    })
  }
}
