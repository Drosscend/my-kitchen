import { usePage } from '@inertiajs/react';
import { formatAmount } from '#core/text';
import { useTranslate } from '~/lib/translate';

function isCountedByPiece(unit: string) {
	return unit === 'piece' || unit === 'unit';
}

export function useQuantityFormat() {
	const t = useTranslate();
	const { locale } = usePage().props;

	const withUnit = (quantity: number, unit: string) =>
		`${formatAmount(quantity, locale)} ${t(`catalog.units.${unit}`, { count: quantity })}`;

	return {
		withUnit,
		toBuy: (quantity: number, unit: string) =>
			isCountedByPiece(unit) ? `× ${formatAmount(quantity, locale)}` : withUnit(quantity, unit),
		inStock: (quantity: number, unit: string) =>
			isCountedByPiece(unit) ? formatAmount(quantity, locale) : withUnit(quantity, unit),
	};
}
