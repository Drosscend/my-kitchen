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
	sweets: {
		isPerishable: false,
		defaultState: 'dry',
		perishableWarningDays: 3,
		shelfStableWarningDays: 14,
		defaultExpiryKind: 'best_before',
	},
	snacks: {
		isPerishable: true,
		defaultState: 'dry',
		perishableWarningDays: 3,
		shelfStableWarningDays: 14,
		defaultExpiryKind: 'use_by',
	},
	drinks: {
		isPerishable: false,
		defaultState: 'dry',
		perishableWarningDays: 3,
		shelfStableWarningDays: 14,
		defaultExpiryKind: 'best_before',
	},
	household: {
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

/**
 * What the names of the categories leave open, for the models that file a product.
 */
export const CATEGORY_GUIDE =
	'What one bakes with, such as flour, sugar, sweetener, yeast, baking soda, bitter cocoa or ground almonds, goes in bakery with the bread. Coconut milk and plant milks go in dairy. A vegetable, a fish or a pulse in a can or a jar goes in canned; jam, compote and fruit in syrup in sweets. Salt, spices, herbs, oils, sauces, gherkins and what is pickled in vinegar go in condiments. Crisps, crackers, nuts, olives and dips go in snacks. What nobody eats or drinks goes in household, such as cleaning, hygiene, medicine, stationery, pet or kitchen supplies: it is always dry and never has a date. Only what fits nowhere else goes in other.';

export const INGREDIENT_UNIT_VALUES = ['g', 'mL', 'piece'] as const;

export const CONTAINER_VALUES = ['jar', 'packet', 'box', 'bottle', 'carton', 'roll'] as const;

export const INGREDIENT_STATE_VALUES = ['fresh', 'frozen', 'dry'] as const;

/**
 * A use by date (DLC) is a safety limit, a best before date (DDM) only a quality one.
 */
export const EXPIRY_KIND_VALUES = ['use_by', 'best_before'] as const;

export type IngredientCategory = keyof typeof INGREDIENT_CATEGORIES;

export type IngredientUnit = (typeof INGREDIENT_UNIT_VALUES)[number];

export type Container = (typeof CONTAINER_VALUES)[number];

export type IngredientState = (typeof INGREDIENT_STATE_VALUES)[number];

export type ExpiryKind = (typeof EXPIRY_KIND_VALUES)[number];

function keysOf<TCatalog extends object>(catalog: TCatalog) {
	// SAFETY: The catalogs are object literals, so their runtime keys are exactly their key type.
	return Object.keys(catalog) as (keyof TCatalog)[];
}

export const INGREDIENT_CATEGORY_VALUES = keysOf(INGREDIENT_CATEGORIES);

export const EXPIRING_CATEGORY_VALUES = INGREDIENT_CATEGORY_VALUES.filter(canExpire);

function isIngredientCategory(value: string): value is IngredientCategory {
	return Object.hasOwn(INGREDIENT_CATEGORIES, value);
}

function isIngredientUnit(value: string): value is IngredientUnit {
	return INGREDIENT_UNIT_VALUES.some((unit) => unit === value);
}

function isIngredientState(value: string): value is IngredientState {
	return INGREDIENT_STATE_VALUES.some((state) => state === value);
}

function isContainer(value: string): value is Container {
	return CONTAINER_VALUES.some((container) => container === value);
}

export function isExpiryKind(value: string): value is ExpiryKind {
	return EXPIRY_KIND_VALUES.some((kind) => kind === value);
}

interface CatalogRecord {
	id: string;
	category: string;
	state: string;
}

/**
 * A stored value outside the catalog is corrupt data, not an input error.
 */
export function parseCatalogValues(record: CatalogRecord) {
	const { category, state } = record;

	if (!isIngredientCategory(category) || !isIngredientState(state)) {
		throw new Error(`Invalid catalog value persisted for ingredient ${record.id}`);
	}

	return { category, state };
}

export function parseCategory(category: string) {
	if (!isIngredientCategory(category)) {
		throw new Error(`Invalid category persisted: ${category}`);
	}

	return category;
}

export function parseUnit(unit: string) {
	if (!isIngredientUnit(unit)) {
		throw new Error(`Invalid unit persisted: ${unit}`);
	}

	return unit;
}

export function parseContainer(container: string | null) {
	if (container !== null && !isContainer(container)) {
		throw new Error(`Invalid container persisted: ${container}`);
	}

	return container;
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

/**
 * Sponges and soap are neither fresh nor frozen, and no date of theirs is shown. One said under another category is kept.
 */
export function canExpire(category: IngredientCategory) {
	return category !== 'household';
}

export function stateOf(category: IngredientCategory, said?: IngredientState) {
	return canExpire(category) && said ? said : defaultState(category);
}

export function catalogOptions() {
	return {
		categories: INGREDIENT_CATEGORY_VALUES.map((value) => ({
			value,
			defaultState: INGREDIENT_CATEGORIES[value].defaultState,
		})),
		containers: [...CONTAINER_VALUES],
		states: [...INGREDIENT_STATE_VALUES],
		expiryKinds: [...EXPIRY_KIND_VALUES],
	};
}
