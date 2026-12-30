import { CONTAINER_VALUES, type Container } from '#inventory/domain/catalog';
import type { Amount } from '#inventory/domain/amount';

const LOOSE = { container: null, size: null };

/**
 * A recipe keeps the words of whoever wrote it, in any language.
 */
const PIECE_WORDS = new Set([
	'pièce',
	'pièces',
	'unité',
	'unités',
	'piece',
	'pieces',
	'unit',
	'units',
	'stück',
	'stücke',
	'pieza',
	'piezas',
	'unidad',
	'unidades',
	'peça',
	'peças',
	'unidade',
	'pezzo',
	'pezzi',
	'unità',
	'sztuka',
	'sztuki',
	'sztuk',
	'szt.',
	'stuk',
	'stuks',
]);

const CONTAINER_WORDS = {
	packet: [
		'sachet',
		'sachets',
		'paquet',
		'paquets',
		'packet',
		'packets',
		'päckchen',
		'sobre',
		'sobres',
		'paquete',
		'paquetes',
		'pacote',
		'pacotes',
		'bustina',
		'bustine',
		'paczka',
		'paczki',
		'paczek',
		'zakje',
		'zakjes',
		'pak',
		'pakken',
	],
	box: [
		'boîte',
		'boîtes',
		'tin',
		'tins',
		'can',
		'cans',
		'dosen',
		'lata',
		'latas',
		'scatola',
		'scatole',
		'puszka',
		'puszki',
		'puszek',
		'blik',
		'blikken',
	],
	jar: ['pot', 'pots', 'bocal', 'bocaux', 'jar', 'jars', 'słoik', 'słoiki', 'słoików'],
	bottle: ['bouteille', 'bouteilles', 'bottle', 'bottles', 'flasche', 'flaschen', 'botella', 'botellas'],
	carton: ['brique', 'briques', 'carton', 'cartons', 'brik', 'briks'],
} satisfies Record<Container, string[]>;

function containerOf(word: string) {
	return CONTAINER_VALUES.find((container) => CONTAINER_WORDS[container].some((name) => name === word)) ?? null;
}

/**
 * Null when the amount says nothing the pantry counts: two spoons of oil, a pinch of salt.
 */
export function recipeAmount(amount: number | null, unit: string | null): Amount | null {
	if (!amount) {
		return null;
	}

	const word = unit?.toLowerCase() ?? '';

	switch (word) {
		case 'g':
			return { ...LOOSE, quantity: amount, unit: 'g' };
		case 'dag':
			return { ...LOOSE, quantity: amount * 10, unit: 'g' };
		case 'kg':
			return { ...LOOSE, quantity: amount * 1000, unit: 'g' };
		case 'ml':
			return { ...LOOSE, quantity: amount, unit: 'mL' };
		case 'cl':
			return { ...LOOSE, quantity: amount * 10, unit: 'mL' };
		case 'dl':
			return { ...LOOSE, quantity: amount * 100, unit: 'mL' };
		case 'l':
			return { ...LOOSE, quantity: amount * 1000, unit: 'mL' };
		case '':
			return { ...LOOSE, quantity: amount, unit: 'piece' };
		default:
			return PIECE_WORDS.has(word) || containerOf(word)
				? { ...LOOSE, quantity: amount, unit: 'piece', container: containerOf(word) }
				: null;
	}
}

/**
 * Nobody buys half an onion.
 */
export function purchaseAmount(amount: number | null, unit: string | null) {
	const said = recipeAmount(amount, unit);

	return said?.unit === 'piece' ? { ...said, quantity: Math.ceil(said.quantity) } : said;
}
