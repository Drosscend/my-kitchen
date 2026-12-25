export const locales = ['fr'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'fr';

export function localeOf({ locale }: { locale: string }) {
	return locales.find((candidate) => candidate === locale) ?? defaultLocale;
}
