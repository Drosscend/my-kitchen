import { urlFor } from '@adonisjs/core/services/url_builder';
import { appUrl } from '#config/app';

/**
 * The layout marks a page without these tags as noindex.
 */
export function seo(route: Parameters<typeof urlFor>[0], title: string, description: string) {
	return {
		title,
		description,
		canonical: new URL(urlFor(route), appUrl).href,
		image: new URL('/og.png', appUrl).href,
	};
}
