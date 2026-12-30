/**
 * To the milligram of a kilogram: 0.7 minus 0.4 is 0.3, not 0.29999999999999993.
 */
export function roundQuantity(quantity: number) {
	return Math.round(quantity * 1e6) / 1e6;
}

export interface PackedQuantity {
	quantity: number;
	unit: string;
	container: string | null;
	size: number | null;
}

/**
 * The number of containers, or null for an amount that does not fill a whole number of them, such as an opened jar.
 */
export function containerCount({ quantity, container, size }: Omit<PackedQuantity, 'unit'>) {
	if (container === null) {
		return null;
	}

	const count = roundQuantity(quantity / (size ?? 1));

	return size === null || Number.isInteger(count) ? count : null;
}

/**
 * Where the shelves say 75 cl rather than 750 ml.
 */
const CENTILITRE_LOCALES = new Set(['fr', 'es', 'it', 'nl']);

/**
 * The unit people read a quantity in, and how many stored ones it holds.
 */
export function readableUnit(quantity: number, unit: string, locale: string) {
	if (unit === 'g' && quantity >= 1000) {
		return { unit: 'kg', scale: 1000 };
	}

	if (unit === 'mL' && quantity >= 1000) {
		return { unit: 'L', scale: 1000 };
	}

	const isRound = quantity >= 100 && quantity % 10 === 0;

	return unit === 'mL' && isRound && CENTILITRE_LOCALES.has(locale) ? { unit: 'cL', scale: 10 } : { unit, scale: 1 };
}
