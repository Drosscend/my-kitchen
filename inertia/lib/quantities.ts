import { usePage } from '@inertiajs/react';
import { amountText } from '#core/amount_text';
import { containerCount, packsOf, readableUnit, roundQuantity } from '#core/quantity';
import { capitalize, formatAmount } from '#core/text';
import { type Amount } from '~/lib/amount_choice';
import { type Ingredient } from '~/lib/catalog';
import { useTranslate } from '~/lib/translate';

type Stock = Pick<Amount, 'quantity' | 'unit'> & { container?: Amount['container'] };

type IngredientStock = Pick<Ingredient, 'quantity' | 'unit' | 'container' | 'batches'>;

function ingredientPacks({ unit, batches }: IngredientStock) {
	return unit === 'piece' ? null : packsOf(batches);
}

type Packs = NonNullable<ReturnType<typeof ingredientPacks>>;

export function useQuantityFormat() {
	const t = useTranslate();
	const { locale } = usePage().props;

	const amount = (value: Amount) => amountText(value, locale, t);
	const total = ({ quantity, unit, container = null }: Stock) => amount({ quantity, unit, container, size: null });

	function packsDetail({ container, count, openedCount }: Packs) {
		if (openedCount === 0) {
			return t('catalog.in_containers', { containers: total({ quantity: count, unit: 'piece', container }) });
		}

		const opened = t(`catalog.opened_containers.${container}`, { count: openedCount });

		return openedCount === count ? opened : t('catalog.including', { containers: opened });
	}

	return {
		amount,
		unitLabel: ({ unit, container }: { unit: string; container: Amount['container'] }, count: number) =>
			t(container ? `catalog.containers.${container}` : `catalog.units.${unit}`, { count }),
		/**
		 * "2 jars of 420 g", or the weight when the batches are not all alike.
		 */
		stock: (ingredient: IngredientStock) => {
			const packs = ingredientPacks(ingredient);

			return packs?.size
				? amount({ ...packs, quantity: packs.count * packs.size, unit: ingredient.unit })
				: total(ingredient);
		},
		/**
		 * The stock in two lines: "2 jars" and "of 420 g", or "600 g" and "with 1 opened jar". `scale` is how much one of
		 * `count` holds.
		 */
		stockParts: (ingredient: IngredientStock) => {
			const packs = ingredientPacks(ingredient);

			if (packs?.size) {
				const { container, count, size } = packs;

				return {
					text: total({ quantity: count, unit: 'piece', container }),
					detail: t('catalog.of_size', { size: total({ quantity: size, unit: ingredient.unit }) }),
					count,
					scale: size,
					unit: 'piece',
					container,
				};
			}

			const { unit, scale } = readableUnit(ingredient.quantity, ingredient.unit, locale);

			return {
				text: total(ingredient),
				detail: packs && packsDetail(packs),
				count: roundQuantity(ingredient.quantity / scale),
				scale,
				unit,
				container: ingredient.container,
			};
		},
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
			value.unit === 'piece' && !value.container ? formatAmount(value.quantity, locale) : total(value),
	};
}
