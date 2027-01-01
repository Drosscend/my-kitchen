import { findByName, productKey } from '#core/text';
import { defaultState } from '#inventory/domain/catalog';
import { ONE_PIECE, recognizeProduct, type RecognizedProduct } from '#inventory/domain/product_dictionary';
import { LINKING_WORDS } from '#inventory/domain/product_match';
import type { Locale } from '#core/domain/locale';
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
 * The items of the list a purchase brings, by its product or by its name.
 */
export function itemsBoughtAs<TItem extends Pick<PantryProduct, 'name' | 'state'> & { ingredientId: string | null }>(
	items: TItem[],
	{ ingredientId, name }: { ingredientId: string | null; name: string },
) {
	const namesake = findProduct(items, name);

	return items.filter((item) => (ingredientId !== null && item.ingredientId === ingredientId) || item === namesake);
}

type FiledProduct = Pick<PantryProduct, 'name' | 'category'>;

/**
 * The longest name the other one starts with: "Gomasio noir" is "Gomasio", but coconut milk is no milk.
 */
function findClosestProduct(products: FiledProduct[], name: string) {
	const key = productKey(name);

	return products
		.filter((product) => {
			const start = `${productKey(product.name)} `;
			const [next] = key.slice(start.length).split(' ');

			return key.startsWith(start) && !LINKING_WORDS.has(next);
		})
		.toSorted((a, b) => b.name.length - a.name.length)
		.at(0);
}

/**
 * Where a product goes when only its name is said: where the household already files that name, else where the
 * dictionary does, else with the closest product of the household. Null when nobody knows.
 */
export function fileProduct(name: string, locale: Locale, products: FiledProduct[]): RecognizedProduct | null {
	const filed = products.filter(({ category }) => category !== 'other');
	const own = findByName(filed, name);
	const recognized = recognizeProduct(name, locale);
	const category = (own ?? recognized ?? findClosestProduct(filed, name))?.category;

	if (!category) {
		return null;
	}

	return recognized?.category === category
		? { ...recognized, isGuess: recognized.isGuess && !own }
		: { category, state: defaultState(category), amount: recognized?.amount ?? ONE_PIECE, isGuess: !own };
}
