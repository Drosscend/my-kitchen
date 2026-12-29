/**
 * To the milligram of a kilogram: 0.7 minus 0.4 is 0.3, not 0.29999999999999993.
 */
export function roundQuantity(quantity: number) {
	return Math.round(quantity * 1e6) / 1e6;
}
