import { PUBLIC_PAGE_NAMES } from '#app/shared/public_pages';
import { publicPageUrl } from '#app/shared/seo';
import { locales } from '#core/domain/locale';
import type { PublicPage } from '#app/shared/public_pages';
import type { HttpContext } from '@adonisjs/core/http';

function alternateLink(language: string, url: string) {
	return `<xhtml:link rel="alternate" hreflang="${language}" href="${url}"/>`;
}

function entriesOf(page: PublicPage) {
	const alternates = [
		...locales.map((locale) => alternateLink(locale, publicPageUrl(page, locale))),
		alternateLink('x-default', publicPageUrl(page, 'en')),
	];

	return locales.map((locale) => `<url><loc>${publicPageUrl(page, locale)}</loc>${alternates.join('')}</url>`);
}

export default class SitemapController {
	execute({ response }: HttpContext) {
		response.header('content-type', 'application/xml; charset=utf-8');

		return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${PUBLIC_PAGE_NAMES.flatMap(entriesOf).join('\n')}
</urlset>
`;
	}
}
