import type { IngredientCategory, IngredientState } from '#inventory/domain/catalog';

export const AISLE_VALUES = ['produce', 'chilled', 'grocery', 'frozen', 'other'] as const;

export type Aisle = (typeof AISLE_VALUES)[number];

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
	spices: 'grocery',
	sweets: 'grocery',
	drinks: 'grocery',
	other: 'other',
} satisfies Record<IngredientCategory, Aisle>;

/**
 * Raisins and almonds are fruits that stand with the groceries.
 */
export function aisleOf(category: IngredientCategory, state: IngredientState): Aisle {
	if (state === 'frozen') {
		return 'frozen';
	}

	const aisle = CATEGORY_AISLES[category];

	return state === 'dry' && aisle === 'produce' ? 'grocery' : aisle;
}
