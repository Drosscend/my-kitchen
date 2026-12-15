import { findByName } from '#utils/text'
import type { IngredientCategory, IngredientState, IngredientUnit } from '#inventory/domain/catalog'

export interface PantryProduct {
  id: string
  name: string
  unit: IngredientUnit
  category: IngredientCategory
  state: IngredientState
  quantity: number
  lowStockThreshold: number
  lastBatchQuantity: number | null
}

/**
 * The product of that name, in that state when one is asked for: frozen
 * peas and fresh ones are two lines of the pantry.
 */
export function findProduct<TProduct extends Pick<PantryProduct, 'name' | 'state'>>(
  products: TProduct[],
  name: string,
  state?: IngredientState
) {
  return findByName(
    state === undefined ? products : products.filter((product) => product.state === state),
    name
  )
}
