import { containerCount } from '#core/quantity';
import { type Batch } from '~/lib/catalog';

const SMALLEST_STEP = 5;

const STEPS = [
	{ from: 500, step: 100 },
	{ from: 50, step: 50 },
	{ from: 10, step: 10 },
];

function roundQuantityBelow(quantity: number) {
	const { step } = STEPS.find(({ from }) => quantity > from) ?? { step: SMALLEST_STEP };

	return (Math.ceil(quantity / step) - 1) * step;
}

function roundQuantityAbove(quantity: number) {
	const { step } = STEPS.find(({ from }) => quantity >= from) ?? { step: SMALLEST_STEP };

	return (Math.floor(quantity / step) + 1) * step;
}

/**
 * How much one press of a button takes out of a batch or adds to it: a whole pack while none is opened, otherwise what
 * leads to the next round quantity.
 */
export function stockStep(batch: Pick<Batch, 'quantity' | 'unit' | 'container' | 'size'>, button: 'minus' | 'plus') {
	const { quantity, unit, size } = batch;

	if (unit === 'piece') {
		return 1;
	}

	if (size !== null && containerCount(batch) !== null) {
		return size;
	}

	return button === 'minus' ? quantity - roundQuantityBelow(quantity) : roundQuantityAbove(quantity) - quantity;
}
