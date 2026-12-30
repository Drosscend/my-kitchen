import { isSameName } from '#core/text';
import { aisleOf, type Aisle } from '#inventory/domain/aisle';
import {
	defaultState,
	INGREDIENT_CATEGORY_VALUES,
	type IngredientCategory,
	type IngredientState,
} from '#inventory/domain/catalog';

/**
 * Where a product stands in the shop, on the list or not: it finds its place again the next time it is bought. Fresh and
 * frozen peas, which bear one name, are told apart by the aisle their category and state usually give.
 */
export interface ShoppingPlace {
	name: string;
	category: IngredientCategory;
	usualAisle: Aisle;
	aisle: Aisle;
}

interface Product {
	name: string;
	category: IngredientCategory;
	state: IngredientState;
}

function spellingOf(name: string) {
	return name.trim().toLowerCase();
}

function categoryRank({ category }: { category: IngredientCategory }) {
	return INGREDIENT_CATEGORY_VALUES.indexOf(category);
}

/**
 * A product nobody placed goes after the last one of its category, or where its category would come.
 */
function usualIndex(places: ShoppingPlace[], { category, usualAisle }: ShoppingPlace) {
	const isBefore = (place: ShoppingPlace) =>
		place.aisle === usualAisle && categoryRank(place) < categoryRank({ category });

	const lastAlike = places.findLastIndex((place) => place.aisle === usualAisle && place.category === category);

	return (lastAlike === -1 ? places.findLastIndex(isBefore) : lastAlike) + 1;
}

function keyOf({ usualAisle, name }: ShoppingPlace) {
	return `${usualAisle} ${name}`;
}

/**
 * Gives a place to every product of the list, among those the household remembers. The very spelling comes first, then
 * a close one: "Steak" takes the place of "Steaks".
 */
export function placesWith<TProduct extends Product>(remembered: ShoppingPlace[], products: TProduct[]) {
	const places = remembered.map((place) => ({ ...place }));
	const placeOf = new Map<TProduct, ShoppingPlace>();

	const wanted = products
		.map((product) => {
			const usualAisle = aisleOf(product.category, product.state);

			return {
				product,
				place: { name: spellingOf(product.name), category: product.category, usualAisle, aisle: usualAisle },
			};
		})
		.toSorted((a, b) => categoryRank(a.place) - categoryRank(b.place));

	for (const { product, place } of wanted) {
		const known =
			places.find((candidate) => keyOf(candidate) === keyOf(place)) ??
			places.find((candidate) => candidate.usualAisle === place.usualAisle && isSameName(candidate.name, place.name));

		if (known) {
			placeOf.set(product, Object.assign(known, { name: place.name, category: place.category }));
		}
	}

	for (const { product, place } of wanted.filter((entry) => !placeOf.has(entry.product))) {
		const namesake = places.find((candidate) => keyOf(candidate) === keyOf(place));

		if (!namesake) {
			places.splice(usualIndex(places, place), 0, place);
		}

		placeOf.set(product, namesake ?? place);
	}

	return { places, placeOf };
}

/**
 * Without a place to follow, it comes first in its aisle.
 */
export function placesAfterMove(
	places: ShoppingPlace[],
	from: ShoppingPlace,
	to: ShoppingPlace,
	previous: ShoppingPlace | null,
) {
	if (previous === from) {
		return places;
	}

	const others = places.filter((place) => place !== from && keyOf(place) !== keyOf(to));
	const firstIndex = others.findIndex(({ aisle }) => aisle === to.aisle);
	const index = previous ? others.indexOf(previous) + 1 : firstIndex;

	return others.toSpliced(index === -1 ? others.length : index, 0, to);
}

/**
 * The category a product nobody knows takes from its closest neighbour, above first. One brought from another aisle says
 * nothing of this one.
 */
export function neighbourCategory(places: ShoppingPlace[], aisle: Aisle, previous: ShoppingPlace | null) {
	const neighbours = places.filter((place) => place.aisle === aisle);
	const nextIndex = previous ? neighbours.indexOf(previous) + 1 : 0;

	return [...neighbours.slice(0, nextIndex).toReversed(), ...neighbours.slice(nextIndex)].find(
		({ category }) => aisleOf(category, defaultState(category)) === aisle,
	)?.category;
}
