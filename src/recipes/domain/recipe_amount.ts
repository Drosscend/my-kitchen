import type { AmountInput } from '#inventory/domain/amount';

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

/**
 * Null when the amount says nothing of what to buy: two spoons of oil, a pinch of salt.
 */
export function purchaseAmount(amount: number | null, unit: string | null): AmountInput | null {
	if (!amount) {
		return null;
	}

	const word = unit?.toLowerCase() ?? '';

	switch (word) {
		case 'g':
			return { quantity: amount, unit: 'g' };
		case 'dag':
			return { quantity: amount * 10, unit: 'g' };
		case 'kg':
			return { quantity: amount * 1000, unit: 'g' };
		case 'ml':
			return { quantity: amount, unit: 'mL' };
		case 'cl':
			return { quantity: amount * 10, unit: 'mL' };
		case 'dl':
			return { quantity: amount * 100, unit: 'mL' };
		case 'l':
			return { quantity: amount * 1000, unit: 'mL' };
		case '':
			return { quantity: Math.ceil(amount), unit: 'piece' };
		default:
			return PIECE_WORDS.has(word) ? { quantity: Math.ceil(amount), unit: 'piece' } : null;
	}
}
