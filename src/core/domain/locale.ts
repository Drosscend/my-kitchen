export const locales = ['fr', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'fr';

/**
 * Each language in its own words, for whoever does not read the current one.
 */
export const localeNames: Record<Locale, string> = {
	fr: 'Français',
	en: 'English',
};

export function localeOf(name: string) {
	return locales.find((locale) => locale === name) ?? defaultLocale;
}
