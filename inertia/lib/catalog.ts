import { type Data } from '@generated/data';
import { type Swatch } from '~/lib/swatch';

export type Ingredient = Data.Inventory.Ingredient;

export type Batch = Ingredient['batches'][number];

export type Catalog = Data.Inventory.Catalog;

export type CommonProduct = Data.Inventory.CommonProduct;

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
	sweets: 'mustard',
	snacks: 'cinnamon',
	drinks: 'cornflower',
	household: 'cinnamon',
	other: 'neutral',
} satisfies Record<Ingredient['category'], Swatch>;

export function defaultState(catalog: Catalog, category: string) {
	return catalog.categories.find((option) => option.value === category)?.defaultState ?? 'fresh';
}

/**
 * Sponges and soap have neither a state nor a date: no form asks for them.
 */
export function canExpire(category: string) {
	return category !== 'household';
}

export function isCategory(value: string): value is Ingredient['category'] {
	return Object.hasOwn(CATEGORY_SWATCHES, value);
}
