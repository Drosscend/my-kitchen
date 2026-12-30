import { findByName } from '#core/text';
import type { IngredientCategory, IngredientState, IngredientUnit } from '#inventory/domain/catalog';
import type { Pack } from '#inventory/domain/ingredient';

export interface PantryProduct {
	id: string;
	name: string;
	unit: IngredientUnit;
	category: IngredientCategory;
	state: IngredientState;
	quantity: number;
	lowStockThreshold: number;
	lastBatchQuantity: number | null;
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
