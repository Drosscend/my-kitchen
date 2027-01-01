import { containerCount, roundQuantity } from '#core/quantity';
import { type Amount } from '~/lib/amount_choice';
import { type Batch, type Ingredient } from '~/lib/catalog';

export type ThresholdPack = Pick<Amount, 'unit'> & { container: NonNullable<Amount['container']>; size: number };

type Stock = Pick<Ingredient, 'unit' | 'usualAmount'> & {
	batches: Pick<Batch, 'quantity' | 'unit' | 'container' | 'size'>[];
};

/**
 * The packs a threshold can be counted in, the one holding most of the stock first. An empty shelf counts in what was
 * bought last, unless the unit of the product changed since.
 */
export function thresholdPacks({ unit, usualAmount, batches }: Stock): ThresholdPack[] {
	const sized = (batches.length > 0 ? batches : [usualAmount]).flatMap(({ container, size, ...amount }) =>
		amount.unit === unit && container !== null && size !== null ? [{ ...amount, container, size }] : [],
	);

	return [...Map.groupBy(sized, ({ container, size }) => `${container} ${size}`).values()]
		.map(([first, ...others]) => ({
			...first,
			quantity: others.reduce((total, { quantity }) => total + quantity, first.quantity),
		}))
		.toSorted((a, b) => b.quantity - a.quantity)
		.map(({ container, size }) => ({ unit, container, size }));
}

/**
 * The first pack a threshold fills a whole number of, or null when only its weight or volume says it.
 */
export function packOfThreshold(threshold: number, packs: ThresholdPack[]) {
	return packs.find((pack) => containerCount({ ...pack, quantity: threshold }) !== null) ?? null;
}

export function countOfThreshold(threshold: number, pack: ThresholdPack | null) {
	return roundQuantity(threshold / (pack?.size ?? 1));
}

export function thresholdOfCount(count: number, pack: ThresholdPack | null) {
	return roundQuantity(count * (pack?.size ?? 1));
}
