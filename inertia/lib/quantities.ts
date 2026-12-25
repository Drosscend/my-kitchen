import { formatAmount } from '#core/text';
import { useTranslate } from '~/lib/translate';

function isCountedByPiece(unit: string) {
	return unit === 'piece' || unit === 'unit';
}

export function useQuantityFormat() {
	const t = useTranslate();

	const withUnit = (quantity: number, unit: string) =>
		`${formatAmount(quantity)} ${t(`catalog.units.${unit}`, { count: quantity })}`;

	return {
		withUnit,
		toBuy: (quantity: number, unit: string) =>
			isCountedByPiece(unit) ? `× ${formatAmount(quantity)}` : withUnit(quantity, unit),
		inStock: (quantity: number, unit: string) =>
			isCountedByPiece(unit) ? formatAmount(quantity) : withUnit(quantity, unit),
	};
}
