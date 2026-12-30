import { productKey } from '#core/text';
import { INGREDIENT_CATEGORY_VALUES, type IngredientCategory } from '#inventory/domain/catalog';

/**
 * A product in the order of its aisle, on the list or not: it finds its place again the next time it is bought.
 */
export interface ShoppingPlace {
	productKey: string;
	category: IngredientCategory;
}

interface Product {
	name: string;
	category: IngredientCategory;
}

function categoryRank({ category }: { category: IngredientCategory }) {
	return INGREDIENT_CATEGORY_VALUES.indexOf(category);
}

/**
 * A product nobody placed goes after the last one of its category, or where its category would come.
 */
export function placesWith(places: ShoppingPlace[], products: Product[]) {
	const categories = new Map(products.map(({ name, category }) => [productKey(name), category]));
	const all = places.map((place) => ({ ...place, category: categories.get(place.productKey) ?? place.category }));

	for (const { name, category } of products.toSorted((a, b) => categoryRank(a) - categoryRank(b))) {
		const key = productKey(name);

		if (all.some((place) => place.productKey === key)) {
			continue;
		}

		const lastAlike = all.findLastIndex((place) => place.category === category);
		const lastBefore = all.findLastIndex((place) => categoryRank(place) < categoryRank({ category }));
		all.splice((lastAlike === -1 ? lastBefore : lastAlike) + 1, 0, { productKey: key, category });
	}

	return all;
}

export function sortedByPlace<TProduct extends Product>(products: TProduct[], places: ShoppingPlace[]) {
	const ranks = new Map(placesWith(places, products).map((place, index) => [place.productKey, index]));

	return products.toSorted((a, b) => (ranks.get(productKey(a.name)) ?? 0) - (ranks.get(productKey(b.name)) ?? 0));
}

/**
 * Without a product to follow, it comes first in the aisle. "Pâté" and "Pâtes" share one place: neither moves past the
 * other.
 */
export function placesAfterMove(places: ShoppingPlace[], movedName: string, previousName: string | null) {
	const movedKey = productKey(movedName);
	const previousKey = previousName === null ? null : productKey(previousName);

	if (previousKey === movedKey) {
		return places;
	}

	const others = places.filter((place) => place.productKey !== movedKey);
	const moved = places.filter((place) => place.productKey === movedKey);

	const previousIndex = others.findIndex((place) => place.productKey === previousKey);

	return others.toSpliced(previousIndex + 1, 0, ...moved);
}
