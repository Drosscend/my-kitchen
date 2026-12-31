import { usePage } from '@inertiajs/react';
import { amountText } from '#core/amount_text';
import { containerCount } from '#core/quantity';
import { capitalize, formatAmount } from '#core/text';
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
		/**
		 * What a batch is made of, its number apart: "Boîtes de 400 g".
		 */
		packs: ({ quantity, unit, container, size }: Amount) => {
			if (container === null) {
				return capitalize(unit === 'piece' ? t('catalog.units.piece', { count: quantity }) : t('catalog.loose'));
			}

			const containers = t(`catalog.containers.${container}`, { count: quantity / (size ?? 1) });

			return capitalize(
				size === null
					? containers
					: t('catalog.containers_of_size', {
							containers,
							size: amount({ quantity: size, unit, container: null, size: null }),
						}),
			);
		},
		/**
		 * The number beside `packs`, or the weight once a pack is opened.
		 */
		packCount: (value: Amount) => {
			const count = value.unit === 'piece' ? value.quantity : containerCount(value);

			return count === null ? amount({ ...value, container: null, size: null }) : formatAmount(count, locale);
		},
		inStock: (value: Stock) =>
			value.unit === 'piece' && !value.container ? formatAmount(value.quantity, locale) : stock(value),
	};
}
