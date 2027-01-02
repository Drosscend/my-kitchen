import { PUBLIC_PAGES } from '#app/shared/public_pages';
import type { PublicPage } from '#app/shared/public_pages';
import type { I18n } from '@adonisjs/i18n';

const LAYOUT_TEXTS = ['common', 'layout'];

const SERVER_TEXTS = [
	'defaults',
	'demo_recipe',
	'emails',
	'notices',
	'push',
	'refusals',
	'sample_kitchen',
	'seo',
	'tools',
	'validator',
];

/**
 * The texts no page behind a session shows.
 */
const PRESENTATION_TEXTS = [
	'assistant_chat',
	'cooking_devices',
	'emails_shown',
	'faq',
	'feature_assistant',
	'feature_expiry',
	'feature_prices',
	'feature_recipes',
	'feature_sharing',
	'feature_shopping',
	'fridge',
	'fridges',
	'home',
	'inventory_screens',
	'invitation_letters',
	'legal',
	'marketing',
	'recipe_screen',
];

function textsOf(i18n: I18n, isNeeded: (file: string) => boolean) {
	return Object.fromEntries(
		Object.entries(i18n.localeTranslations).filter(([identifier]) => isNeeded(identifier.split('.')[0])),
	);
}

export function publicPageTexts(i18n: I18n, page: PublicPage) {
	const files = new Set<string>([...LAYOUT_TEXTS, ...PUBLIC_PAGES[page]]);

	return textsOf(i18n, (file) => files.has(file));
}

export function applicationTexts(i18n: I18n) {
	const unused = new Set([...SERVER_TEXTS, ...PRESENTATION_TEXTS]);

	return textsOf(i18n, (file) => !unused.has(file));
}
