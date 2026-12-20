import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import { AddIngredient } from '#inventory/actions/add_ingredient'
import { AddIngredientBatch } from '#inventory/actions/add_ingredient_batch'
import {
  validateBatch,
  type Ingredient,
  type InvalidIngredientError,
} from '#inventory/domain/ingredient'
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { ExpiryKind } from '#inventory/domain/catalog'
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
  householdId: HouseholdIdentifier
  purchases: Purchase[]
  /**
   * The items of the basket left behind, which leave the list too.
   */
  discarded: string[]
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
 * batch of its ingredient, or a new ingredient, and leaves the list with
 * the discarded ones.
 */
@inject()
export class StorePurchases {
  constructor(
    private readonly shoppingItems: ShoppingItemRepository,
    private readonly addIngredient: AddIngredient,
    private readonly addIngredientBatch: AddIngredientBatch,
    private readonly transactions: TransactionManager
  ) {}

  async execute(params: StorePurchasesParams): Promise<StorePurchasesResult> {
    const listed = await this.shoppingItems.listForHousehold(params.householdId)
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

      await this.shoppingItems.delete(params.householdId, [
        ...purchases.map(({ item }) => item.id),
        ...params.discarded,
      ])
      return ok(stored)
    })
  }

  /**
   * A linked item is counted in the unit of its ingredient; any other one
   * may match a product the pantry gained since it was listed.
   */
  async #store(item: ShoppingItem, { expiresOn, expiryKind }: Purchase) {
    const result = item.ingredientId
      ? await this.addIngredientBatch.execute({
          householdId: item.householdId,
          id: item.ingredientId,
          batch: { quantity: item.quantity, expiresOn, expiryKind },
        })
      : await this.addIngredient.execute({
          householdId: item.householdId,
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          category: item.category,
          state: item.state,
          expiresOn,
          expiryKind,
        })

    if (!result.ok) {
      throw new Error(`Cannot store the validated purchase ${item.id}: ${result.error.type}`)
    }

    return result.value
  }
}
