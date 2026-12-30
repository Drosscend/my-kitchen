/**
 * The pages search engines read, by route, with the message files each of them needs besides those of the layout: they
 * carry their texts in their HTML.
 */
export const PUBLIC_PAGES = {
	'home': [
		'assistant_chat',
		'connector',
		'cooking',
		'cooking_devices',
		'emails_shown',
		'expiry',
		'faq',
		'fridge',
		'home',
		'inventory_screens',
		'invitation_letters',
		'marketing',
		'recipe_screen',
		'signup',
	],
	'features.recipes': ['cooking', 'cooking_devices', 'feature_recipes', 'marketing', 'recipe_screen', 'signup'],
	'features.expiry': ['expiry', 'feature_expiry', 'fridge', 'inventory_screens', 'marketing', 'signup'],
	'features.shopping': ['feature_shopping', 'marketing', 'signup'],
	'features.prices': ['feature_prices', 'signup'],
	'features.sharing': [
		'emails_shown',
		'expiry',
		'feature_sharing',
		'fridge',
		'fridges',
		'invitation_letters',
		'signup',
	],
	'features.assistant': ['assistant_chat', 'connector', 'feature_assistant', 'marketing', 'signup'],
	'legal.show': ['legal'],
} as const;

export type PublicPage = keyof typeof PUBLIC_PAGES;

// SAFETY: The registry is an object literal, so its runtime keys are exactly its key type.
export const PUBLIC_PAGE_NAMES = Object.keys(PUBLIC_PAGES) as PublicPage[];

export function publicPageOf(route: string | undefined) {
	const name = route?.replace(/^localized\./, '');

	return PUBLIC_PAGE_NAMES.find((page) => page === name);
}
