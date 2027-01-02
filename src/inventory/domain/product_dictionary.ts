import { locales, type Locale } from '#core/domain/locale';
import { capitalize, findByName, normalizeText, productKey } from '#core/text';
import {
	defaultState,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	type IngredientCategory,
	type IngredientState,
} from '#inventory/domain/catalog';
import { germanProducts } from '#inventory/domain/product_dictionary/de';
import { englishProducts } from '#inventory/domain/product_dictionary/en';
import { spanishProducts } from '#inventory/domain/product_dictionary/es';
import { frenchProducts } from '#inventory/domain/product_dictionary/fr';
import { italianProducts } from '#inventory/domain/product_dictionary/it';
import { dutchProducts } from '#inventory/domain/product_dictionary/nl';
import { polishProducts } from '#inventory/domain/product_dictionary/pl';
import { brazilianProducts } from '#inventory/domain/product_dictionary/pt_br';
import { LINKING_WORDS, plainName } from '#inventory/domain/product_match';
import type { Amount } from '#inventory/domain/amount';
import type { ProductList } from '#inventory/domain/product_dictionary/product_list';

/**
 * What people buy differs from one country to the next: each language has its own list, not a translation.
 */
const PRODUCTS: Record<Locale, ProductList> = {
	'fr': frenchProducts,
	'en': englishProducts,
	'de': germanProducts,
	'es': spanishProducts,
	'pt-BR': brazilianProducts,
	'it': italianProducts,
	'pl': polishProducts,
	'nl': dutchProducts,
};

const KNOWN_CATEGORIES = INGREDIENT_CATEGORY_VALUES.filter((category) => category !== 'other');

export const ONE_PIECE: Amount = { quantity: 1, unit: 'piece', container: null, size: null };

export interface CommonProduct extends Amount {
	name: string;
	aliases: string[];
	category: IngredientCategory;
	state: IngredientState;
}

function namedProducts(locale: Locale, group: 'names' | 'examples'): CommonProduct[] {
	return KNOWN_CATEGORIES.flatMap((category) =>
		INGREDIENT_STATE_VALUES.flatMap((state) =>
			(PRODUCTS[locale][category][group][state] ?? '')
				.split('\n')
				.map((line) => line.trim())
				.filter(Boolean)
				.map((name) => ({ ...ONE_PIECE, name: capitalize(name), aliases: [], category, state })),
		),
	);
}

/**
 * The products suggested while somebody types, those with a usual amount first.
 */
export function commonProducts(locale: Locale): CommonProduct[] {
	const usual = KNOWN_CATEGORIES.flatMap((category) =>
		PRODUCTS[locale][category].usual.map(({ name, quantity, unit, container = null, aliases = [], state }) => ({
			name,
			aliases,
			category,
			state: state ?? defaultState(category),
			quantity,
			unit,
			container,
			size: container === null || unit === 'piece' ? null : quantity,
		})),
	);

	return [...usual, ...namedProducts(locale, 'names')];
}

/**
 * What a product is counted, packed or cut in is not the product: "Boîte de 6 œufs" are eggs.
 */
const MEASURES = new Set(
	[
		'g kg cl l ml kilo douzaine docena duzia',
		'boite paquet bouteille sachet pot bocal bocau brique barquette pack bidon tube cannette canette rouleau',
		'botte bouquet gousse tete branche morceau pave escalope bloc tranche filet tablette',
		'lata paquete bolsa botella bote brik caja tarro bandeja rollo manojo loncha filete tableta barra diente',
		'scatola scatole pacco pacchi busta buste bottiglia bottiglie barattolo barattoli vasetto vasetti cartone cartoni',
		'confezione confezioni rotolo rotoli vaschetta vaschette mazzo spicchio spicchi fetta fette filetto filetti',
		'pacote saco garrafa pote vidro caixa rolo maco dente fatia file',
		'tin can jar bag box bottle carton packet bunch clove slice piece',
	]
		.join(' ')
		.split(' '),
);

function withoutMeasure(name: string) {
	const words = name.split(/[\s'’]+/);

	const start = words.findIndex((word) => {
		const key = productKey(word);

		return !/^\d/.test(key) && !MEASURES.has(key) && !LINKING_WORDS.has(key);
	});

	return words.slice(Math.max(start, 0)).join(' ');
}

/**
 * What makes two names look alike: their words, the first one above all, and the pieces of three letters they share.
 */
function traitsOf(name: string) {
	const spellings = normalizeText(name).split(' ');
	const words = spellings.map(productKey);

	const pieces = words.flatMap((word) => {
		const padded = `^${word}$`;

		return Array.from({ length: padded.length - 2 }, (_, index) => padded.slice(index, index + 3));
	});

	return [...new Set([`first ${spellings[0]}`, ...spellings.map((word) => `spelling ${word}`), ...words, ...pieces])];
}

/**
 * Under it, the closest name is no better than chance.
 */
const MIN_LIKENESS = 0.4;

const NEIGHBOURS = 25;

function heaviest<TValue extends string>(votes: { value: TValue; weight: number }[]) {
	const weights = Map.groupBy(votes, ({ value }) => value);

	const [[winner]] = [...weights]
		.map(([value, alike]) => [value, alike.reduce((sum, { weight }) => sum + weight, 0)] as const)
		.toSorted(([, first], [, second]) => second - first);

	return winner;
}

/**
 * Finds the products whose names look the most like another one, a rare trait counting more than a common one.
 */
function neighbourSearch(products: CommonProduct[]) {
	const entries = products.flatMap((product) =>
		[product.name, ...product.aliases].map((name) => ({ product, traits: traitsOf(name) })),
	);

	const holders = new Map<string, number[]>();

	for (const [index, { traits }] of entries.entries()) {
		for (const trait of traits) {
			const indexes = holders.get(trait) ?? [];
			indexes.push(index);
			holders.set(trait, indexes);
		}
	}

	const weightOf = (trait: string) => Math.log(entries.length / (holders.get(trait)?.length ?? entries.length)) ** 2;
	const lengthOf = (traits: string[]) => Math.sqrt(traits.reduce((sum, trait) => sum + weightOf(trait), 0)) || 1;
	const lengths = entries.map(({ traits }) => lengthOf(traits));

	return (name: string) => {
		const traits = traitsOf(name);
		const length = lengthOf(traits);
		const shared = new Map<number, number>();

		for (const trait of traits) {
			for (const index of holders.get(trait) ?? []) {
				shared.set(index, (shared.get(index) ?? 0) + weightOf(trait));
			}
		}

		return [...shared]
			.map(([index, weight]) => ({
				product: entries[index].product,
				likeness: weight / lengths[index] / length,
			}))
			.toSorted((a, b) => b.likeness - a.likeness)
			.slice(0, NEIGHBOURS);
	};
}

/**
 * Built once for each language, when somebody first needs it.
 */
function once<TValue>(build: (locale: Locale) => TValue) {
	const built = new Map<Locale, TValue>();

	return (locale: Locale) => {
		const value = built.get(locale) ?? build(locale);
		built.set(locale, value);

		return value;
	};
}

const everyProduct = once((locale) => [...commonProducts(locale), ...namedProducts(locale, 'examples')]);

const productsByKey = once((locale) =>
	Map.groupBy(
		everyProduct(locale).flatMap((product) =>
			[product.name, ...product.aliases].map((name) => ({ name, product, key: productKey(name) })),
		),
		({ key }) => key,
	),
);

const neighboursOf = once((locale) => neighbourSearch(everyProduct(locale)));

function findKnownProduct(name: string, locale: Locale) {
	return [name, withoutMeasure(name)]
		.map((candidate) => findByName(productsByKey(locale).get(productKey(candidate)) ?? [], candidate)?.product)
		.find(Boolean);
}

export interface RecognizedProduct {
	category: IngredientCategory;
	state: IngredientState;
	amount: Amount;
	/**
	 * The name is not in the dictionary: those that look like it say where it goes.
	 */
	isGuess: boolean;
}

function usualAmountOf({ quantity, unit, container, size }: CommonProduct): Amount {
	return { quantity, unit, container, size };
}

/**
 * A list holds names in the languages of all its members. A name that is food in one of them, such as "Persil", says nothing.
 */
export function findHouseholdProduct(name: string) {
	const known = locales.flatMap((locale) => findKnownProduct(plainName(name), locale) ?? []);

	return known.every(({ category }) => category === 'household') ? known.at(0) : undefined;
}

/**
 * Null when no name of the dictionary looks like it.
 */
export function recognizeProduct(typedName: string, locale: Locale): RecognizedProduct | null {
	const name = plainName(typedName);
	const known = findKnownProduct(name, locale) ?? findHouseholdProduct(name);

	if (known) {
		return { category: known.category, state: known.state, amount: usualAmountOf(known), isGuess: false };
	}

	const neighbours = neighboursOf(locale)(withoutMeasure(name));
	const [closest] = neighbours;

	if (!closest || closest.likeness < MIN_LIKENESS) {
		return null;
	}

	const votes = neighbours.map(({ product, likeness }) => ({ product, weight: likeness ** 2 }));
	const category = heaviest(votes.map(({ product, weight }) => ({ value: product.category, weight })));
	const alike = votes.filter(({ product }) => product.category === category);

	return {
		category,
		state: heaviest(alike.map(({ product, weight }) => ({ value: product.state, weight }))),
		amount: closest.product.category === category ? usualAmountOf(closest.product) : ONE_PIECE,
		isGuess: true,
	};
}
