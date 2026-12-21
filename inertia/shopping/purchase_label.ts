import { formatAmount } from '#utils/text';
import { type Catalog } from '~/inventory/catalog';

function isCountedByPiece(unit: string) {
	return unit === 'piece' || unit === 'unit';
}

/**
 * "500 g", "2 sachets", and "× 3" for what is counted by the piece.
 */
export function purchaseLabel(quantity: number, unit: string, catalog: Catalog) {
	return isCountedByPiece(unit) ? `× ${formatAmount(quantity)}` : stockLabel(quantity, unit, catalog);
}

/**
 * The same in a sentence, where pieces are a bare number: "Reste 3".
 */
export function stockLabel(quantity: number, unit: string, catalog: Catalog) {
	if (isCountedByPiece(unit)) {
		return formatAmount(quantity);
	}

	const option = catalog.units.find(({ value }) => value === unit);

	return `${formatAmount(quantity)} ${quantity > 1 ? option?.plural : option?.label}`;
}
