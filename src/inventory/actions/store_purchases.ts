import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import { AddIngredient } from '#inventory/actions/add_ingredient'
import { AddIngredientBatch } from '#inventory/actions/add_ingredient_batch'
import { convertQuantity, type ExpiryKind } from '#inventory/domain/catalog'
import {
  validateBatch,
  type Ingredient,
  type InvalidIngredientError,
} from '#inventory/domain/ingredient'
import { findProduct } from '#inventory/domain/pantry_product'
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query'
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { UserIdentifier } from '#identity/domain/user_identifier'
import type {
  InvalidShoppingItemError,
  ShoppingItem,
  ShoppingItemChanges,
  ShoppingItemNotFoundError,
} from '#inventory/domain/shopping_item'

export interface Purchase extends Pick<ShoppingItemChanges, 'quantity' | 'unit' | 'category'> {
  id: string
  /**
   * Null for no date. A fresh product has to say which.
   */
  expiresOn?: string | null
  expiryKind?: ExpiryKind
}

export interface StorePurchasesParams {
  userId: UserIdentifier
  purchases: Purchase[]
}

export interface MissingExpiryDateError {
  type: 'missing_expiry_date'
  name: string
}

export type StorePurchasesResult = Result<
  Ingredient[],
  | ShoppingItemNotFoundError
  | InvalidShoppingItemError
  | MissingExpiryDateError
  | InvalidIngredientError
>

/**
 * Puts what was bought on the shelves, in one go: each purchase becomes a
 * batch of its ingredient, or a new ingredient, and leaves the list.
 */
@inject()
export class StorePurchases {
  constructor(
    private readonly shoppingItems: ShoppingItemRepository,
    private readonly pantryProducts: PantryProductsQuery,
    private readonly addIngredient: AddIngredient,
    private readonly addIngredientBatch: AddIngredientBatch,
    private readonly transactions: TransactionManager
  ) {}

  async execute(params: StorePurchasesParams): Promise<StorePurchasesResult> {
    const listed = await this.shoppingItems.listForUser(params.userId)
    const purchases: { item: ShoppingItem; purchase: Purchase }[] = []

    for (const purchase of params.purchases) {
      const bought = listed.find(({ id }) => id === purchase.id)?.with(purchase)

      if (!bought) {
        return err({ type: 'shopping_item_not_found' })
      }

      if (!bought.ok) {
        return bought
      }

      const item = bought.value

      const batch = validateBatch({ quantity: item.quantity, expiresOn: purchase.expiresOn })

      if (!batch.ok) {
        return err(batch.error)
      }

      if (item.state === 'fresh' && purchase.expiresOn === undefined) {
        return err({ type: 'missing_expiry_date', name: item.name })
      }

      purchases.push({ item, purchase })
    }

    return this.transactions.run(async () => {
      const stored: Ingredient[] = []

      for (const { item, purchase } of purchases) {
        stored.push(await this.#store(item, purchase))
      }

      await this.shoppingItems.delete(
        params.userId,
        purchases.map(({ item }) => item.id)
      )
      return ok(stored)
    })
  }

  /**
   * The pantry may have gained the product since the item was listed.
   */
  async #store(item: ShoppingItem, { expiresOn, expiryKind }: Purchase) {
    const products = await this.pantryProducts.execute(item.userId)
    const product =
      products.find(({ id }) => id === item.ingredientId) ??
      findProduct(products, item.name, item.state)
    const quantity = product && convertQuantity(item.quantity, item.unit, product.unit)
    const result =
      product && quantity
        ? await this.addIngredientBatch.execute({
            userId: item.userId,
            id: product.id,
            batch: { quantity, expiresOn, expiryKind },
          })
        : await this.addIngredient.execute({
            userId: item.userId,
            name: item.name,
            quantity: item.quantity,
            unit: item.unit,
            category: item.category,
            state: item.state,
            lowStockThreshold: 0,
            expiresOn,
            expiryKind,
          })

    if (!result.ok) {
      throw new Error(`Cannot store the validated purchase ${item.id}: ${result.error.type}`)
    }

    return result.value
  }
}
