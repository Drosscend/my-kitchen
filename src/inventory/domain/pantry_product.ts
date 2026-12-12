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
 * What two spellings of a product share: case, accents, ligatures and
 * plurals do not count, so "Œuf" is "oeufs".
 */
function productKey(name: string) {
  return name
    .toLowerCase()
    .replaceAll('œ', 'oe')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replaceAll('’', "'")
    .split(/\s+/)
    .map((word) => (word.length > 3 ? word.replace(/[sx]$/, '') : word))
    .join(' ')
    .trim()
}

export function isSameProduct(name: string, other: string) {
  return productKey(name) === productKey(other)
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
  return products.find(
    (product) =>
      isSameProduct(product.name, name) && (state === undefined || product.state === state)
  )
}
