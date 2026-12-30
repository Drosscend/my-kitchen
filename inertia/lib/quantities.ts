import { usePage } from '@inertiajs/react';
import { amountText } from '#core/amount_text';
import { containerCount } from '#core/quantity';
import { formatAmount } from '#core/text';
import { type Amount } from '~/lib/amount_choice';
import { useTranslate } from '~/lib/translate';

type Stock = Pick<Amount, 'quantity' | 'unit'> & { container?: Amount['container'] };

export function useQuantityFormat() {
	const t = useTranslate();
	const { locale } = usePage().props;

	const amount = (value: Amount) => amountText(value, locale, t);
	const stock = ({ quantity, unit, container = null }: Stock) => amount({ quantity, unit, container, size: null });

	return {
		amount,
		unitLabel: ({ unit, container }: { unit: string; container: Amount['container'] }, count: number) =>
			t(container ? `catalog.containers.${container}` : `catalog.units.${unit}`, { count }),
		stock,
		toBuy: (value: Amount) =>
			value.unit === 'piece' && value.container === null ? `× ${formatAmount(value.quantity, locale)}` : amount(value),
		/**
		 * Without the size, for the little room of a button: "2 pots".
		 */
		short: (value: Amount) => {
			const count = containerCount(value);

			return value.unit === 'piece' && value.container === null
				? formatAmount(value.quantity, locale)
				: amount(count === null ? value : { ...value, quantity: count, unit: 'piece', size: null });
		},
		inStock: (value: Stock) =>
			value.unit === 'piece' && !value.container ? formatAmount(value.quantity, locale) : stock(value),
	};
}
