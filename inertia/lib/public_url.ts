import { usePage } from '@inertiajs/react';
import { defaultLocale } from '#core/domain/locale';
import { client } from '~/client';

export type PublicPage =
	| 'home'
	| 'features.recipes'
	| 'features.expiry'
	| 'features.shopping'
	| 'features.prices'
	| 'features.sharing'
	| 'features.assistant'
	| 'legal.show';

/**
 * A public page has one address per language: French ones bear no prefix.
 */
export function usePublicUrl() {
	const { locale } = usePage().props;

	return (page: PublicPage) =>
		locale === defaultLocale ? client.urlFor(page) : client.urlFor(`localized.${page}`, { locale });
}
