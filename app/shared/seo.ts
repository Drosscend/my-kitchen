import { urlFor } from '@adonisjs/core/services/url_builder';
import { appUrl } from '#config/app';
import type { I18n } from '@adonisjs/i18n';

/**
 * The layout marks a page without these tags as noindex.
 */
export function seo(i18n: I18n, route: Parameters<typeof urlFor>[0], page: string) {
	return {
		title: i18n.t(`seo.${page}.title`),
		description: i18n.t(`seo.${page}.description`),
		canonical: new URL(urlFor(route), appUrl).href,
		image: new URL('/og.png', appUrl).href,
	};
}
