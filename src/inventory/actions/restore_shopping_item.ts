import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import { validateName, type InvalidIngredientError } from '#inventory/domain/ingredient'
import { findProduct } from '#inventory/domain/pantry_product'
import {
  ShoppingItem,
  validatePurchaseQuantity,
  type InvalidPurchaseQuantityError,
  type RemovedShoppingItem,
} from '#inventory/domain/shopping_item'
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query'
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'

export interface RestoreShoppingItemParams {
  householdId: HouseholdIdentifier
  item: RemovedShoppingItem
}

export interface RestoredShoppingItem {
  item: ShoppingItem
  isRestored: boolean
}

export type RestoreShoppingItemError = InvalidIngredientError | InvalidPurchaseQuantityError
export type RestoreShoppingItemResult = Result<RestoredShoppingItem, RestoreShoppingItemError>

/**
 * Puts back an item taken off the list. The link to an ingredient holds only
 * for one of the household's own. An item listed again in the meantime stays as
 * it is, so that undoing twice adds nothing.
 */
@inject()
export class RestoreShoppingItem {
  constructor(
    private readonly shoppingItems: ShoppingItemRepository,
    private readonly pantryProducts: PantryProductsQuery,
    private readonly transactions: TransactionManager
  ) {}

  async execute(params: RestoreShoppingItemParams): Promise<RestoreShoppingItemResult> {
    const name = validateName(params.item.name)

    if (!name.ok) {
      return err(name.error)
    }

    const quantity = validatePurchaseQuantity(params.item.quantity)

    if (!quantity.ok) {
      return err(quantity.error)
    }

    return this.transactions.run(async () => {
      const products = await this.pantryProducts.execute(params.householdId)
      const product = products.find(({ id }) => id === params.item.ingredientId)
      const item = ShoppingItem.restored(
        params.householdId,
        { ...params.item, name: name.value, quantity: quantity.value },
        product
      )
      const listed = await this.shoppingItems.listForHousehold(params.householdId)
      const twin =
        listed.find((other) => product !== undefined && other.ingredientId === product.id) ??
        findProduct(listed, item.name, item.state)

      if (twin) {
        return ok({ item: twin, isRestored: false })
      }

      await this.shoppingItems.insertUnlessListed(item)
      return ok({ item, isRestored: true })
    })
  }
}
