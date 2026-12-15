import { inject } from '@adonisjs/core'
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository'
import type { UserIdentifier } from '#identity/domain/user_identifier'

export interface RemoveShoppingItemsParams {
  userId: UserIdentifier
  ids: string[]
}

/**
 * An item already gone is no error: the list ends up the same.
 */
@inject()
export class RemoveShoppingItems {
  constructor(private readonly shoppingItems: ShoppingItemRepository) {}

  async execute(params: RemoveShoppingItemsParams) {
    await this.shoppingItems.delete(params.userId, params.ids)
  }
}
