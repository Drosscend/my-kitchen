import type { IngredientCategory, IngredientState } from '#inventory/domain/catalog';

export const AISLE_VALUES = ['produce', 'chilled', 'grocery', 'frozen', 'household', 'other'] as const;

export type Aisle = (typeof AISLE_VALUES)[number];

export function parseAisle(aisle: string) {
	const known = AISLE_VALUES.find((value) => value === aisle);

	if (!known) {
		throw new Error(`Invalid aisle persisted: ${aisle}`);
	}

	return known;
}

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
	sweets: 'grocery',
	snacks: 'grocery',
	drinks: 'grocery',
	household: 'household',
	other: 'other',
} satisfies Record<IngredientCategory, Aisle>;

/**
 * Raisins stand with the groceries, and so does long life milk.
 */
export function aisleOf(category: IngredientCategory, state: IngredientState): Aisle {
	if (state === 'frozen') {
		return 'frozen';
	}

	const aisle = CATEGORY_AISLES[category];

	return state === 'dry' && (aisle === 'produce' || aisle === 'chilled') ? 'grocery' : aisle;
}
