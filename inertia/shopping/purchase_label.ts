import { formatAmount } from '#utils/text';
import { type Catalog } from '~/inventory/catalog';

function isCountedByPiece(unit: string) {
	return unit === 'piece' || unit === 'unit';
}

export function purchaseLabel(quantity: number, unit: string, catalog: Catalog) {
	return isCountedByPiece(unit) ? `× ${formatAmount(quantity)}` : stockLabel(quantity, unit, catalog);
}

export function stockLabel(quantity: number, unit: string, catalog: Catalog) {
	if (isCountedByPiece(unit)) {
		return formatAmount(quantity);
	}

	const option = catalog.units.find(({ value }) => value === unit);

	return `${formatAmount(quantity)} ${quantity > 1 ? option?.plural : option?.label}`;
}
