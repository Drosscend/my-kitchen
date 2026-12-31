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
 * "Brown rice" is rice, while "jus de citron" is no lemon.
 */
const LAST_WORD_LOCALES: Locale[] = ['en', 'de', 'nl'];

/**
 * What a product comes in is not the product: "Paquet de pâtes" is pasta. Polish declines the name that follows, which
 * then is no longer the one of the list.
 */
const PACKAGES: Partial<Record<Locale, RegExp>> = {
	'fr': /^(?:bo[iî]te|paquet|bouteille|sachet|pot|boca[lu]|brique|tranche|filet|tablette|rouleau|barquette|pack)[sx]? (?:de |d['’])/i,
	'es': /^(?:lata|paquete|bolsa|botella|bote|brik|caja|tarro|loncha|filete|tableta|rollo|bandeja|pack)s? de /i,
	'it': /^(?:scatol[ae]|pacc(?:o|hi)|bust[ae]|bottigli[ae]|barattol[oi]|vasett[oi]|carton[ei]|confezion[ei]|fett[ae]|filett[oi]|tavolett[ae]|rotol[oi]|vaschett[ae]) (?:di |d['’])/i,
	'pt-BR': /^(?:lata|pacote|saco|garrafa|pote|vidro|caixa|fatia|filé|barra|rolo|bandeja)s? de /i,
};

/**
 * Failing the name and the aliases, the longest product the name is about: "Lasagnes maison" are lasagne. The keys of a
 * list cost far more than a search in it: prepare them once for many names.
 */
export function nameRecognizer<TItem extends { name: string; aliases: string[] }>(items: TItem[], locale: Locale) {
	const byKey = Map.groupBy(items, ({ name }) => productKey(name));

	const byAlias = Map.groupBy(
		items.flatMap((item) => item.aliases.map((alias) => ({ item, key: productKey(alias) }))),
		({ key }) => key,
	);

	const longestFirst = items
		.toSorted((a, b) => b.name.length - a.name.length)
		.map((item) => ({ item, key: productKey(item.name) }));

	function recognize(name: string) {
		const key = productKey(name);

		return (
			findByName(byKey.get(key) ?? [], name) ??
			byAlias.get(key)?.[0].item ??
			(LAST_WORD_LOCALES.includes(locale)
				? longestFirst.find((candidate) => key.endsWith(` ${candidate.key}`))?.item
				: undefined) ??
			longestFirst.find((candidate) => key.startsWith(`${candidate.key} `))?.item
		);
	}

	return (name: string): TItem | undefined =>
		recognize(name) ?? recognize(name.trim().replace(PACKAGES[locale] ?? '', ''));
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
