import { type Data } from '@generated/data'
import { type Swatch } from '~/swatch'

export type Ingredient = Data.Inventory.Ingredient
export type Batch = Ingredient['batches'][number]

export type CatalogOption = { value: string; label: string }

export type Catalog = {
  categories: (CatalogOption & { defaultState: string; defaultExpiryKind: string })[]
  units: (CatalogOption & { plural: string })[]
  states: CatalogOption[]
  expiryKinds: CatalogOption[]
}

export type CommonProduct = {
  name: string
  aliases: string[]
  category: Ingredient['category']
  state: Ingredient['state']
  quantity: number
  unit: Ingredient['unit']
  expiryKind: Batch['expiryKind']
}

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

/**
 * Mirrors the server: a dry product carries a best before date, otherwise
 * a new date takes the default kind of its category.
 */
export function defaultExpiryKind(catalog: Catalog, category: string, state: string) {
  if (state === 'dry') {
    return 'best_before'
  }

  return (
    catalog.categories.find((option) => option.value === category)?.defaultExpiryKind ?? 'use_by'
  )
}

/**
 * Mirrors the server: starches, spices and other groceries start dry.
 */
export function defaultState(catalog: Catalog, category: string) {
  return catalog.categories.find((option) => option.value === category)?.defaultState ?? 'fresh'
}

export function isCategory(value: string): value is Ingredient['category'] {
  return Object.hasOwn(CATEGORY_SWATCHES, value)
}
