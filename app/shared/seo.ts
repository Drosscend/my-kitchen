import { urlFor } from '@adonisjs/core/services/url_builder';
import { appUrl } from '#config/app';
import { defaultLocale, localeNames, localeOf, locales, type Locale } from '#core/domain/locale';
import type { PublicPage } from '#app/shared/public_pages';
import type { I18n } from '@adonisjs/i18n';

/**
 * The names Facebook knows the languages by.
 */
const OPEN_GRAPH_LOCALES: Record<Locale, string> = {
	'fr': 'fr_FR',
	'en': 'en_GB',
	'de': 'de_DE',
	'es': 'es_ES',
	'pt-BR': 'pt_BR',
	'it': 'it_IT',
	'pl': 'pl_PL',
	'nl': 'nl_NL',
};

export function publicPageUrl(page: PublicPage, locale: Locale) {
	// SAFETY: every translated page takes its language and nothing else, as the home page does.
	const translated = `localized.${page}` as 'localized.home';
	const path = locale === defaultLocale ? urlFor(page) : urlFor(translated, { locale });

	return new URL(path, appUrl).href;
}

/**
 * The layout marks a page without these tags as noindex.
 */
export function seo(i18n: I18n, page: PublicPage) {
	const locale = localeOf(i18n.locale);
	const texts = page.replace('features.', '').replace('.show', '');

	return {
		title: i18n.t(`seo.${texts}.title`),
		description: i18n.t(`seo.${texts}.description`),
		canonical: publicPageUrl(page, locale),
		image: new URL(`/og/${locale}.png`, appUrl).href,
		openGraphLocale: OPEN_GRAPH_LOCALES[locale],
		alternates: locales.map((alternate) => ({
			locale: alternate,
			name: localeNames[alternate],
			url: publicPageUrl(page, alternate),
		})),
		fallback: publicPageUrl(page, 'en'),
	};
}
