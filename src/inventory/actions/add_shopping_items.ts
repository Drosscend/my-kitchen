import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import { validateName, type InvalidIngredientError } from '#inventory/domain/ingredient'
import { findProduct } from '#inventory/domain/pantry_product'
import {
  ShoppingItem,
  validatePurchaseQuantity,
  type InvalidPurchaseQuantityError,
  type NewShoppingItem,
} from '#inventory/domain/shopping_item'
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query'
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'

export interface AddShoppingItemsParams {
  householdId: HouseholdIdentifier
  items: NewShoppingItem[]
}

export interface ListedItems {
  added: ShoppingItem[]
  alreadyListed: ShoppingItem[]
}

export type AddShoppingItemsError = InvalidIngredientError | InvalidPurchaseQuantityError
export type AddShoppingItemsResult = Result<ListedItems, AddShoppingItemsError>

/**
 * A name the pantry knows restocks that ingredient. One already on the list
 * keeps its line and its quantity, and leaves the basket if it was there.
 */
@inject()
export class AddShoppingItems {
  constructor(
    private readonly shoppingItems: ShoppingItemRepository,
    private readonly pantryProducts: PantryProductsQuery,
    private readonly transactions: TransactionManager
  ) {}

  async execute(params: AddShoppingItemsParams): Promise<AddShoppingItemsResult> {
    for (const { name, amount } of params.items) {
      const validName = validateName(name)

      if (!validName.ok) {
        return err(validName.error)
      }

      const quantity = amount ? validatePurchaseQuantity(amount.quantity) : null

      if (quantity && !quantity.ok) {
        return err(quantity.error)
      }
    }

    return this.transactions.run(async () => {
      const products = await this.pantryProducts.execute(params.householdId)
      const listed = await this.shoppingItems.listForHousehold(params.householdId)
      const added: ShoppingItem[] = []
      const alreadyListed: ShoppingItem[] = []

      for (const input of params.items) {
        const product = findProduct(products, input.name, input.state)
        const twin =
          listed.find((item) => item.ingredientId !== null && item.ingredientId === product?.id) ??
          findProduct(listed, input.name, input.state)

        if (twin) {
          const item = twin.backToList()
          await this.shoppingItems.update(item)
          alreadyListed.push(item)
          continue
        }

        const item = product
          ? ShoppingItem.forProduct(params.householdId, product, input.amount)
          : ShoppingItem.unlinked(params.householdId, input)
        await this.shoppingItems.insertUnlessListed(item)
        listed.push(item)
        added.push(item)
      }

      return ok({ added, alreadyListed })
    })
  }
}
