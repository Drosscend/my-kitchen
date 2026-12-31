import { locales, type Locale } from '#core/domain/locale';
import { nameRecognizer } from '#core/text';
import {
	defaultExpiryKind,
	defaultState,
	INGREDIENT_CATEGORY_VALUES,
	type Container,
	type ExpiryKind,
	type IngredientCategory,
	type IngredientState,
	type IngredientUnit,
} from '#inventory/domain/catalog';
import { germanProducts } from '#inventory/domain/common_products/de';
import { englishProducts } from '#inventory/domain/common_products/en';
import { spanishProducts } from '#inventory/domain/common_products/es';
import { frenchProducts } from '#inventory/domain/common_products/fr';
import { italianProducts } from '#inventory/domain/common_products/it';
import { dutchProducts } from '#inventory/domain/common_products/nl';
import { polishProducts } from '#inventory/domain/common_products/pl';
import { brazilianProducts } from '#inventory/domain/common_products/pt_br';
import type { CommonProductList } from '#inventory/domain/common_products/product_list';

/**
 * The kind of date is null when the one of its category fits.
 */
export interface CommonProduct {
	name: string;
	aliases: string[];
	category: IngredientCategory;
	state: IngredientState;
	quantity: number;
	unit: IngredientUnit;
	container: Container | null;
	size: number | null;
	expiryKind: ExpiryKind | null;
}

function productsOf(list: CommonProductList) {
	return INGREDIENT_CATEGORY_VALUES.flatMap((category) =>
		list[category].map((product): CommonProduct => ({
			...product,
			aliases: product.aliases ?? [],
			container: product.container ?? null,
			size: null,
			category,
			state: product.state ?? defaultState(category),
			expiryKind: product.expiryKind ?? null,
		})),
	);
}

/**
 * What people buy differs from one country to the next: each language has its own list, not a translation.
 */
export const COMMON_PRODUCTS: Record<Locale, CommonProduct[]> = {
	'fr': productsOf(frenchProducts),
	'en': productsOf(englishProducts),
	'de': productsOf(germanProducts),
	'es': productsOf(spanishProducts),
	'pt-BR': productsOf(brazilianProducts),
	'it': productsOf(italianProducts),
	'pl': productsOf(polishProducts),
	'nl': productsOf(dutchProducts),
};

const recognizers = new Map(locales.map((locale) => [locale, nameRecognizer(COMMON_PRODUCTS[locale], locale)]));

export function findCommonProduct(name: string, locale: Locale) {
	return recognizers.get(locale)?.(name);
}

/**
 * A pantry may hold names in the languages of all its members.
 */
function findInEveryLanguage(name: string) {
	return locales.flatMap((locale) => findCommonProduct(name, locale) ?? []);
}

export function usualExpiryKind({ name, category, state }: Pick<CommonProduct, 'name' | 'category' | 'state'>) {
	const common = findInEveryLanguage(name).find((product) => product.category === category && product.expiryKind);

	return common?.expiryKind ?? defaultExpiryKind(category, state);
}

/**
 * Sponges and soap are bought with the rest, never kept in the pantry.
 */
export function isHouseholdProduct(name: string) {
	return findInEveryLanguage(name).some(({ category }) => category === 'other');
}
