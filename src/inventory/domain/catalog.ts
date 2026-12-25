/**
 * A batch that truly spoils warns `perishableWarningDays` ahead, any other one `shelfStableWarningDays`.
 */
export const INGREDIENT_CATEGORIES = {
	vegetables: {
		isPerishable: true,
		defaultState: 'fresh',
		perishableWarningDays: 2,
		shelfStableWarningDays: 14,
		defaultExpiryKind: 'use_by',
	},
	fruits: {
		isPerishable: true,
		defaultState: 'fresh',
		perishableWarningDays: 2,
		shelfStableWarningDays: 14,
		defaultExpiryKind: 'use_by',
	},
	meat: {
		isPerishable: true,
		defaultState: 'fresh',
		perishableWarningDays: 2,
		shelfStableWarningDays: 14,
		defaultExpiryKind: 'use_by',
	},
	fish: {
		isPerishable: true,
		defaultState: 'fresh',
		perishableWarningDays: 1,
		shelfStableWarningDays: 14,
		defaultExpiryKind: 'use_by',
	},
	dairy: {
		isPerishable: true,
		defaultState: 'fresh',
		perishableWarningDays: 3,
		shelfStableWarningDays: 14,
		defaultExpiryKind: 'use_by',
	},
	bakery: {
		isPerishable: true,
		defaultState: 'fresh',
		perishableWarningDays: 2,
		shelfStableWarningDays: 14,
		defaultExpiryKind: 'best_before',
	},
	meals: {
		isPerishable: true,
		defaultState: 'fresh',
		perishableWarningDays: 2,
		shelfStableWarningDays: 14,
		defaultExpiryKind: 'use_by',
	},
	starches: {
		isPerishable: false,
		defaultState: 'dry',
		perishableWarningDays: 2,
		shelfStableWarningDays: 14,
		defaultExpiryKind: 'best_before',
	},
	canned: {
		isPerishable: false,
		defaultState: 'dry',
		perishableWarningDays: 3,
		shelfStableWarningDays: 30,
		defaultExpiryKind: 'best_before',
	},
	condiments: {
		isPerishable: false,
		defaultState: 'dry',
		perishableWarningDays: 3,
		shelfStableWarningDays: 30,
		defaultExpiryKind: 'best_before',
	},
	spices: {
		isPerishable: false,
		defaultState: 'dry',
		perishableWarningDays: 2,
		shelfStableWarningDays: 30,
		defaultExpiryKind: 'best_before',
	},
	sweets: {
		isPerishable: false,
		defaultState: 'dry',
		perishableWarningDays: 3,
		shelfStableWarningDays: 14,
		defaultExpiryKind: 'best_before',
	},
	drinks: {
		isPerishable: false,
		defaultState: 'dry',
		perishableWarningDays: 3,
		shelfStableWarningDays: 14,
		defaultExpiryKind: 'best_before',
	},
	other: {
		isPerishable: false,
		defaultState: 'dry',
		perishableWarningDays: 3,
		shelfStableWarningDays: 14,
		defaultExpiryKind: 'best_before',
	},
} as const;

export const INGREDIENT_UNIT_VALUES = ['g', 'kg', 'mL', 'L', 'unit', 'piece', 'packet', 'box'] as const;

export const INGREDIENT_STATE_VALUES = ['fresh', 'frozen', 'dry'] as const;

/**
 * A use by date (DLC) is a safety limit, a best before date (DDM) only a quality one.
 */
export const EXPIRY_KIND_VALUES = ['use_by', 'best_before'] as const;

export type IngredientCategory = keyof typeof INGREDIENT_CATEGORIES;

export type IngredientUnit = (typeof INGREDIENT_UNIT_VALUES)[number];

export type IngredientState = (typeof INGREDIENT_STATE_VALUES)[number];

export type ExpiryKind = (typeof EXPIRY_KIND_VALUES)[number];

export function keysOf<TCatalog extends object>(catalog: TCatalog) {
	// SAFETY: The catalogs are object literals, so their runtime keys are exactly their key type.
	return Object.keys(catalog) as (keyof TCatalog)[];
}

export const INGREDIENT_CATEGORY_VALUES = keysOf(INGREDIENT_CATEGORIES);

function isIngredientCategory(value: string): value is IngredientCategory {
	return Object.hasOwn(INGREDIENT_CATEGORIES, value);
}

function isIngredientUnit(value: string): value is IngredientUnit {
	return INGREDIENT_UNIT_VALUES.some((unit) => unit === value);
}

function isIngredientState(value: string): value is IngredientState {
	return INGREDIENT_STATE_VALUES.some((state) => state === value);
}

export function isExpiryKind(value: string): value is ExpiryKind {
	return EXPIRY_KIND_VALUES.some((kind) => kind === value);
}

interface CatalogRecord {
	id: string;
	unit: string;
	category: string;
	state: string;
}

/**
 * A stored value outside the catalog is corrupt data, not an input error.
 */
export function parseCatalogValues(record: CatalogRecord) {
	const { unit, category, state } = record;

	if (!isIngredientUnit(unit) || !isIngredientCategory(category) || !isIngredientState(state)) {
		throw new Error(`Invalid catalog value persisted for ingredient ${record.id}`);
	}

	return { unit, category, state };
}

/**
 * Freezing suspends perishability, and a dry product keeps at room temperature whatever its category.
 */
export function isPerishable(state: IngredientState, category: IngredientCategory) {
	return state === 'fresh' && INGREDIENT_CATEGORIES[category].isPerishable;
}

/**
 * A dry product carries a best before date, even in a category whose fresh products carry a use by date.
 */
export function defaultExpiryKind(category: IngredientCategory, state: IngredientState) {
	return state === 'dry' ? 'best_before' : INGREDIENT_CATEGORIES[category].defaultExpiryKind;
}

export function defaultState(category: IngredientCategory): IngredientState {
	return INGREDIENT_CATEGORIES[category].defaultState;
}

const UNIT_SCALES = {
	g: { measure: 'weight', scale: 1 },
	kg: { measure: 'weight', scale: 1000 },
	mL: { measure: 'volume', scale: 1 },
	L: { measure: 'volume', scale: 1000 },
	unit: { measure: 'count', scale: 1 },
	piece: { measure: 'count', scale: 1 },
	packet: { measure: 'packet', scale: 1 },
	box: { measure: 'box', scale: 1 },
} satisfies Record<IngredientUnit, { measure: string; scale: number }>;

/**
 * To the milligram of a kilogram: 0.7 minus 0.4 is 0.3, not 0.29999999999999993.
 */
export function roundQuantity(quantity: number) {
	return Math.round(quantity * 1e6) / 1e6;
}

/**
 * Null when the units do not measure the same thing.
 */
export function convertQuantity(quantity: number, from: IngredientUnit, to: IngredientUnit) {
	return UNIT_SCALES[from].measure === UNIT_SCALES[to].measure
		? roundQuantity((quantity * UNIT_SCALES[from].scale) / UNIT_SCALES[to].scale)
		: null;
}

export function catalogOptions() {
	return {
		categories: INGREDIENT_CATEGORY_VALUES.map((value) => ({
			value,
			defaultState: INGREDIENT_CATEGORIES[value].defaultState,
		})),
		units: [...INGREDIENT_UNIT_VALUES],
		states: [...INGREDIENT_STATE_VALUES],
		expiryKinds: [...EXPIRY_KIND_VALUES],
	};
}
