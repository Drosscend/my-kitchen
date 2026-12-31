import { areAccentsApart, findByName, productKey } from '#core/text';
import type { PantryProduct } from '#inventory/domain/pantry_product';

/**
 * What follows one of them makes another product: coconut milk is no milk.
 */
export const LINKING_WORDS = new Set(
	'de d du des of di da do von van aux au a with mit met con com al alla'.split(' '),
);

/**
 * What stands between brackets tells how to use the product, not which one it is.
 */
export function plainName(name: string) {
	return name.replaceAll(/\s*\([^)]*\)/g, '').trim() || name;
}

/**
 * "10 min" and "10min" are one word.
 */
function wordsOf(name: string) {
	return productKey(plainName(name))
		.replaceAll(/(\d) (?=(?:min|g|kg|cl|ml|l)\b)/g, '$1')
		.split(' ');
}

const WATER_WORDS = new Set(['eau', 'water', 'wasser', 'agua', 'acqua', 'woda', 'wody']);

/**
 * Water comes from the tap, unlike coconut water.
 */
export function isTapWater(name: string) {
	const [first, second = ''] = wordsOf(name);

	return WATER_WORDS.has(first) && !LINKING_WORDS.has(second);
}

/**
 * The words one name adds to the other, or null when they do not start alike or when what is added makes another
 * product.
 */
function addedWords(first: string[], second: string[]) {
	const [short, long] = first.length <= second.length ? [first, second] : [second, first];
	const added = long.filter((word) => !short.includes(word));
	const isSameProduct = short[0] === long[0] && short.every((word) => long.includes(word));

	return isSameProduct && added.every((word) => !LINKING_WORDS.has(word)) ? added.length : null;
}

/**
 * Finds products by the names recipes write. Their words cost more than a search in them: prepare them once for many
 * names.
 */
export function productMatcher(products: PantryProduct[]) {
	const entries = products.map((product) => ({ product, words: wordsOf(product.name) }));
	const byId = new Map(products.map((product) => [product.id, product]));
	const byName = Map.groupBy(entries, ({ words }) => words.join(' '));

	return {
		withId: (id: string | null) => (id === null ? undefined : byId.get(id)),

		/**
		 * The product that bears the very name, brackets aside: no need to ask.
		 */
		named(name: string) {
			const namesakes = (byName.get(wordsOf(name).join(' ')) ?? []).flatMap(({ product }) =>
				areAccentsApart(plainName(product.name), plainName(name)) ? [] : product,
			);

			const inStock = namesakes.filter((product) => product.quantity > 0);

			return findByName(inStock, name) ?? inStock[0] ?? findByName(namesakes, name) ?? namesakes[0];
		},

		/**
		 * The product a recipe probably means, for somebody to confirm: "Oignons jaunes" are the "Oignons" of the pantry.
		 * What is in stock comes first, then the closest name.
		 */
		suggested(name: string): PantryProduct | undefined {
			const words = wordsOf(name);

			const [closest] = entries
				.flatMap((entry) => {
					const distance = addedWords(words, entry.words);

					return distance === null ? [] : [{ product: entry.product, distance }];
				})
				.toSorted((a, b) => Number(b.product.quantity > 0) - Number(a.product.quantity > 0) || a.distance - b.distance);

			return closest?.product;
		},
	};
}

export type ProductMatcher = ReturnType<typeof productMatcher>;
