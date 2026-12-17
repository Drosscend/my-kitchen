import { inject } from '@adonisjs/core'
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { UserIdentifier } from '#identity/domain/user_identifier'

export interface RemoveShoppingItemsParams {
  userId: UserIdentifier
  ids: string[]
}

/**
 * An item already gone is no error: the list ends up the same. Returns the
 * items removed, to offer to put them back.
 */
@inject()
export class RemoveShoppingItems {
  constructor(
    private readonly shoppingItems: ShoppingItemRepository,
    private readonly transactions: TransactionManager
  ) {}

  async execute(params: RemoveShoppingItemsParams) {
    return this.transactions.run(async () => {
      const listed = await this.shoppingItems.listForUser(params.userId)
      const removed = listed.filter((item) => params.ids.includes(item.id))
      await this.shoppingItems.delete(
        params.userId,
        removed.map((item) => item.id)
      )

      return removed
    })
  }
}
