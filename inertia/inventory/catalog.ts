import { type Data } from '@generated/data'
import { type Swatch } from '~/swatch'

export type Ingredient = Data.Inventory.Ingredient
export type Batch = Ingredient['batches'][number]

export type Catalog = Data.Inventory.Catalog
export type CommonProduct = Data.Inventory.CommonProduct

export const CATEGORY_SWATCHES = {
  vegetables: 'sage',
  fruits: 'tomato',
  meat: 'tomato',
  fish: 'cornflower',
  dairy: 'cornflower',
  bakery: 'cinnamon',
  meals: 'cornflower',
  starches: 'mustard',
  canned: 'sage',
  condiments: 'sage',
  spices: 'cinnamon',
  sweets: 'mustard',
  drinks: 'cornflower',
  other: 'neutral',
} satisfies Record<Ingredient['category'], Swatch>

export function defaultState(catalog: Catalog, category: string) {
  return catalog.categories.find((option) => option.value === category)?.defaultState ?? 'fresh'
}

export function isCategory(value: string): value is Ingredient['category'] {
  return Object.hasOwn(CATEGORY_SWATCHES, value)
}
