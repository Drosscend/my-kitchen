import { normalizeText } from '#core/text';

/**
 * Two shops of a chain have prices of their own: the town, or the district, tells them apart.
 */
export interface Shop {
	name: string;
	town: string | null;
}

/**
 * What tells the format of a shop, in the languages of the application, and nothing of the group it belongs to.
 */
const FORMAT_WORDS = new Set(
	[
		'super hyper hiper iper mini maxi extra express city local daily drive pieton online shop store superstore',
		'market supermarket hypermarket hipermarket minimarket food go to little simply',
		'marche supermarche hypermarche contact proximite proxi geant petit montagne',
		'markt supermarkt foodmarkt center centrum',
		'mercado supermercado supermercados hipermercado bairro minuto',
		'mercato supermercato ipermercato',
		'sklep delikatesy',
	].flatMap((words) => words.split(' ')),
);

/**
 * The groups that write a format in one word with their name, or shorten it.
 */
const GROUP_SPELLINGS = new Map([
	['ah', 'albert heijn'],
	['eurospar', 'spar'],
	['interspar', 'spar'],
	['ipercoop', 'coop'],
	['monop', 'monoprix'],
]);

/**
 * The shops of a group print the same text for the same product, whatever their format: "Carrefour Market" is
 * "Carrefour", "Hyper U" is "U". Their prices are never compared as one.
 */
export function groupKey(name: string) {
	const key = normalizeText(name);
	const named = key.split(' ').filter((word) => !FORMAT_WORDS.has(word));
	const words = named.filter((word) => word.length > 1);
	const group = (words.length > 0 ? words : named).join(' ') || key;

	return GROUP_SPELLINGS.get(group) ?? group;
}

export function parseShop({ shop, town }: { shop: string | null; town: string | null }): Shop | null {
	return shop === null ? null : { name: shop, town };
}

export function shopKey({ name, town }: Shop) {
	return `${normalizeText(name)}, ${normalizeText(town ?? '')}`;
}

export function isSameShop(first: Shop, second: Shop) {
	return shopKey(first) === shopKey(second);
}
