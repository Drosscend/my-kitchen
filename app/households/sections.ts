/**
 * The sections of a household's kitchen, each opened at its own route.
 */
export const SECTION_ROUTES = {
	inventory: 'inventory.index',
	shopping: 'shopping.index',
	recipes: 'recipes.index',
} as const;

export type Section = keyof typeof SECTION_ROUTES;

export const SECTION_PATTERN = /^(inventory|shopping|recipes)$/;
