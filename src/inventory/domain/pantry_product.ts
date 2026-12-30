import { findByName, productKey } from '#core/text';
import type { IngredientCategory, IngredientState, IngredientUnit } from '#inventory/domain/catalog';
import type { Pack } from '#inventory/domain/ingredient';

export interface PantryProduct {
	id: string;
	name: string;
	unit: IngredientUnit;
	category: IngredientCategory;
	state: IngredientState;
	quantity: number;
	lastPack: Pack;
}

/**
 * Frozen peas and fresh ones are two lines of the pantry.
 */
export function findProduct<TProduct extends Pick<PantryProduct, 'name' | 'state'>>(
	products: TProduct[],
	name: string,
	state?: IngredientState,
) {
	return findByName(state === undefined ? products : products.filter((product) => product.state === state), name);
}

/**
 * The longest name the other one starts with, among those with a category: "Champignons des champs" are "Champignons",
 * but a mushroom soup is not.
 */
export function findClosestProduct<TProduct extends Pick<PantryProduct, 'name' | 'category'>>(
	products: TProduct[],
	name: string,
) {
	const words = `${productKey(name)} `;

	return products
		.filter((product) => product.category !== 'other' && words.startsWith(`${productKey(product.name)} `))
		.toSorted((a, b) => b.name.length - a.name.length)
		.at(0);
}
