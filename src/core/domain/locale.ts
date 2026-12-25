export const locales = ['fr'] as const;

export const defaultLocale = 'fr' satisfies (typeof locales)[number];
