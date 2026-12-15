import { inject } from '@adonisjs/core'
import { AISLE_VALUES, AISLES, aisleOf, type Aisle } from '#inventory/domain/aisle'
import { isHouseholdProduct } from '#inventory/domain/common_products'
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository'
import type { UserIdentifier } from '#identity/domain/user_identifier'
import type { IngredientCategory, IngredientState, IngredientUnit } from '#inventory/domain/catalog'

export interface ShoppingItemView {
  id: string
  ingredientId: string | null
  name: string
  quantity: number
  unit: IngredientUnit
  category: IngredientCategory
  state: IngredientState
  aisle: Aisle
  aisleLabel: string
  inBasket: boolean
  household: boolean
}

/**
 * The shopping list of one user, basket included, aisle after aisle.
 */
@inject()
export class ShoppingListQuery {
  constructor(private readonly shoppingItems: ShoppingItemRepository) {}

  async execute(userId: UserIdentifier): Promise<ShoppingItemView[]> {
    const items = await this.shoppingItems.listForUser(userId)

    return items
      .map((item) => {
        const aisle = aisleOf(item.category, item.state)

        return {
          id: item.id,
          ingredientId: item.ingredientId,
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          category: item.category,
          state: item.state,
          aisle,
          aisleLabel: AISLES[aisle].label,
          inBasket: item.inBasket,
          household: item.ingredientId === null && isHouseholdProduct(item.name),
        }
      })
      .sort((a, b) => AISLE_VALUES.indexOf(a.aisle) - AISLE_VALUES.indexOf(b.aisle))
  }
}
