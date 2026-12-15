import { inject } from '@adonisjs/core'
import { UserIdentifier } from '#identity/domain/user_identifier'
import { parseCatalogValues } from '#inventory/domain/catalog'
import { ShoppingItem } from '#inventory/domain/shopping_item'
import { ShoppingItemIdentifier } from '#inventory/domain/shopping_item_identifier'
import { TransactionManager } from '#shared/services/transaction_manager'

@inject()
export class ShoppingItemRepository {
  constructor(private readonly transactions: TransactionManager) {}

  /**
   * A linked item reads the current name, unit, category and state of its
   * ingredient, its own copy once the ingredient is gone.
   */
  async listForUser(userId: UserIdentifier) {
    const records = await this.transactions
      .currentDatabase()
      .selectFrom('shopping_items')
      .leftJoin('ingredients', 'ingredients.id', 'shopping_items.ingredient_id')
      .select(({ fn }) => [
        'shopping_items.id',
        'shopping_items.user_id',
        'shopping_items.ingredient_id',
        'shopping_items.quantity',
        'shopping_items.in_basket',
        'shopping_items.created_at',
        fn.coalesce('ingredients.name', 'shopping_items.name').as('name'),
        fn.coalesce('ingredients.unit', 'shopping_items.unit').as('unit'),
        fn.coalesce('ingredients.category', 'shopping_items.category').as('category'),
        fn.coalesce('ingredients.state', 'shopping_items.state').as('state'),
      ])
      .where('shopping_items.user_id', '=', userId.toString())
      .orderBy('shopping_items.created_at')
      .execute()

    return records.map((record) =>
      ShoppingItem.create({
        id: ShoppingItemIdentifier.fromString(record.id),
        userId: UserIdentifier.fromString(record.user_id),
        ingredientId: record.ingredient_id,
        name: record.name,
        quantity: record.quantity,
        ...parseCatalogValues(record),
        isInBasket: record.in_basket,
        createdAt: record.created_at,
      })
    )
  }

  async findForUser(userId: UserIdentifier, id: string) {
    const record = await this.transactions
      .currentDatabase()
      .selectFrom('shopping_items')
      .leftJoin('ingredients', 'ingredients.id', 'shopping_items.ingredient_id')
      .select(({ fn }) => [
        'shopping_items.id',
        'shopping_items.ingredient_id',
        'shopping_items.quantity',
        'shopping_items.in_basket',
        'shopping_items.created_at',
        fn.coalesce('ingredients.name', 'shopping_items.name').as('name'),
        fn.coalesce('ingredients.unit', 'shopping_items.unit').as('unit'),
        fn.coalesce('ingredients.category', 'shopping_items.category').as('category'),
        fn.coalesce('ingredients.state', 'shopping_items.state').as('state'),
      ])
      .where('shopping_items.user_id', '=', userId.toString())
      .where('shopping_items.id', '=', id)
      .executeTakeFirst()

    return record
      ? ShoppingItem.create({
          id: ShoppingItemIdentifier.fromString(record.id),
          userId,
          ingredientId: record.ingredient_id,
          name: record.name,
          quantity: record.quantity,
          ...parseCatalogValues(record),
          isInBasket: record.in_basket,
          createdAt: record.created_at,
        })
      : null
  }

  /**
   * An ingredient holds one line at most. Returns false when it was listed
   * already.
   */
  async insertUnlessListed(item: ShoppingItem) {
    const inserted = await this.transactions
      .currentDatabase()
      .insertInto('shopping_items')
      .values({
        id: item.id,
        user_id: item.userId.toString(),
        ingredient_id: item.ingredientId,
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        category: item.category,
        state: item.state,
        in_basket: item.isInBasket,
        created_at: item.createdAt,
      })
      .onConflict((conflict) => conflict.column('ingredient_id').doNothing())
      .returning('id')
      .executeTakeFirst()

    return inserted !== undefined
  }

  async update(item: ShoppingItem) {
    await this.transactions
      .currentDatabase()
      .updateTable('shopping_items')
      .set({
        quantity: item.quantity,
        unit: item.unit,
        category: item.category,
        state: item.state,
        in_basket: item.isInBasket,
      })
      .where('id', '=', item.id)
      .where('user_id', '=', item.userId.toString())
      .execute()
  }

  async delete(userId: UserIdentifier, ids: string[]) {
    if (ids.length === 0) {
      return
    }

    await this.transactions
      .currentDatabase()
      .deleteFrom('shopping_items')
      .where('user_id', '=', userId.toString())
      .where('id', 'in', ids)
      .execute()
  }
}
