import { inject } from '@adonisjs/core'
import { err, type Result } from '#core/result'
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type {
  InvalidShoppingItemError,
  ShoppingItem,
  ShoppingItemChanges,
  ShoppingItemNotFoundError,
} from '#inventory/domain/shopping_item'

export interface UpdateShoppingItemParams {
  householdId: HouseholdIdentifier
  id: string
  changes: ShoppingItemChanges
}

export type UpdateShoppingItemResult = Result<
  ShoppingItem,
  ShoppingItemNotFoundError | InvalidShoppingItemError
>

@inject()
export class UpdateShoppingItem {
  constructor(private readonly shoppingItems: ShoppingItemRepository) {}

  async execute(params: UpdateShoppingItemParams): Promise<UpdateShoppingItemResult> {
    const item = await this.shoppingItems.findInHousehold(params.householdId, params.id)

    if (!item) {
      return err({ type: 'shopping_item_not_found' })
    }

    const updated = item.with(params.changes)

    if (updated.ok) {
      await this.shoppingItems.update(updated.value)
    }

    return updated
  }
}
