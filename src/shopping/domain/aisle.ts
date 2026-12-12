import { keysOf, type IngredientCategory, type IngredientState } from '#inventory/domain/catalog'

/**
 * The parts of a store, in the order the list shows them.
 */
export const AISLES = {
  produce: { label: 'Fruits et légumes' },
  chilled: { label: 'Frais' },
  grocery: { label: 'Épicerie' },
  frozen: { label: 'Surgelés' },
  other: { label: 'Autres' },
} as const

export type Aisle = keyof typeof AISLES
export const AISLE_VALUES = keysOf(AISLES)

const CATEGORY_AISLES = {
  vegetables: 'produce',
  fruits: 'produce',
  meat: 'chilled',
  fish: 'chilled',
  dairy: 'chilled',
  bakery: 'grocery',
  meals: 'chilled',
  starches: 'grocery',
  canned: 'grocery',
  condiments: 'grocery',
  spices: 'grocery',
  sweets: 'grocery',
  drinks: 'grocery',
  other: 'other',
} satisfies Record<IngredientCategory, Aisle>

/**
 * Raisins and almonds are fruits that stand with the groceries.
 */
export function aisleOf(category: IngredientCategory, state: IngredientState): Aisle {
  if (state === 'frozen') {
    return 'frozen'
  }

  const aisle = CATEGORY_AISLES[category]
  return state === 'dry' && aisle === 'produce' ? 'grocery' : aisle
}
