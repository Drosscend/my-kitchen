import type { Locale } from '#core/domain/locale';

/**
 * The letters Unicode does not take apart into a base and an accent.
 */
const PLAIN_LETTERS = new Map([
	['œ', 'oe'],
	['æ', 'ae'],
	['ß', 'ss'],
	['ł', 'l'],
	['ø', 'o'],
]);

export function normalizeText(text: string) {
	return text
		.toLowerCase()
		.replace(/[œæßłø]/g, (letter) => PLAIN_LETTERS.get(letter) ?? letter)
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.replace(/[^\p{L}\p{N}]+/gu, ' ')
		.trim();
}

/**
 * Plurals do not count: "Œufs" is "oeuf", and "Tomatoes" is "tomato".
 */
export function productKey(name: string) {
	return normalizeText(name)
		.split(' ')
		.map((word) => (word.length > 3 ? word.replace(/(?<=o)es$|[sx]$/, '') : word))
		.join(' ');
}

export function capitalize(text: string) {
	return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * "Pâté" is not "Pâtes", though both have the key "pate". A name typed without any accent may be either.
 */
export function areAccentsApart(first: string, second: string) {
	const [firstEnds, secondEnds] = [first, second].map((name) =>
		/\p{Diacritic}/u.test(name.normalize('NFD'))
			? (
					name
						.toLowerCase()
						.normalize('NFC')
						.match(/é(?=[sx]?(?!\p{L}))/gu) ?? []
				).length
			: null,
	);

	return firstEnds !== null && secondEnds !== null && firstEnds !== secondEnds;
}

export function isSameName(first: string, second: string) {
	return productKey(first) === productKey(second) && !areAccentsApart(first, second);
}

/**
 * The very spelling wins over a close one: "Steak" is "Steaks" only when nothing else is "Steak".
 */
export function findByName<TItem extends { name: string }>(items: TItem[], name: string): TItem | undefined {
	const matches = items.filter((item) => isSameName(item.name, name));
	const spelling = name.trim().toLowerCase();

	return matches.find((item) => item.name.toLowerCase() === spelling) ?? matches[0];
}

/**
 * What follows one of them makes another product: coconut milk is no milk.
 */
export const LINKING_WORDS = new Set(
	'de d du des of di da do von van aux au a with mit met con com al alla'.split(' '),
);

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
 * The languages that name the product last: "Brown rice" is rice, while "Pizza chorizo" is pizza.
 */
const LAST_WORD_LOCALES: Locale[] = ['en', 'de', 'nl'];

/**
 * Failing the name and the aliases, the product the name is about: "Lasagnes maison" are lasagne, but "Tarte au citron"
 * is no lemon. The keys of a list cost far more than a search in it: prepare them once for many names.
 */
export function nameRecognizer<TItem extends { name: string; aliases: string[] }>(items: TItem[], locale: Locale) {
	const byKey = Map.groupBy(items, ({ name }) => productKey(name));

	const byAlias = Map.groupBy(
		items.flatMap((item) => item.aliases.map((alias) => ({ item, key: productKey(alias) }))),
		({ key }) => key,
	);

	const longestFirst = items
		.toSorted((a, b) => b.name.length - a.name.length)
		.map((item) => ({ item, words: ` ${productKey(item.name)} ` }));

	function findSubject(key: string) {
		const words = key.split(' ');
		const link = words.findIndex((word) => LINKING_WORDS.has(word));
		const text = ` ${key} `;
		const linkStart = link === -1 ? text.length : words.slice(0, link).join(' ').length;

		const [subject] = longestFirst
			.flatMap((candidate) => {
				const start = text.indexOf(candidate.words);

				return start === -1 || start >= linkStart
					? []
					: [{ item: candidate.item, start, end: start + candidate.words.length }];
			})
			.toSorted((a, b) => (LAST_WORD_LOCALES.includes(locale) ? b.end - a.end : a.start - b.start));

		return subject?.item;
	}

	function recognize(name: string) {
		const key = productKey(name);

		return findByName(byKey.get(key) ?? [], name) ?? byAlias.get(key)?.[0].item ?? findSubject(key);
	}

	return (name: string): TItem | undefined => recognize(name) ?? recognize(withoutMeasure(name));
}

const FRACTIONS: [number, string][] = [
	[1 / 8, '⅛'],
	[1 / 4, '¼'],
	[1 / 3, '⅓'],
	[3 / 8, '⅜'],
	[1 / 2, '½'],
	[5 / 8, '⅝'],
	[2 / 3, '⅔'],
	[3 / 4, '¾'],
	[7 / 8, '⅞'],
];

/**
 * A fraction stands for its value written with two decimals, 0.33 or 0.67, but not for its neighbours: 0.13 is not an
 * eighth.
 */
export function formatAmount(value: number, locale: string) {
	if (Number.isInteger(value)) {
		return String(value);
	}

	const whole = Math.floor(value);
	const fraction = FRACTIONS.find(([ratio]) => Math.abs(value - whole - ratio) < 0.004);

	if (fraction) {
		return `${whole || ''}${fraction[1]}`;
	}

	return value.toLocaleString(locale, {
		maximumSignificantDigits: 3,
		maximumFractionDigits: 0,
		roundingPriority: 'morePrecision',
		useGrouping: false,
	});
}
