import { containerCount } from '#core/quantity';
import { type Batch, type Ingredient } from '~/lib/catalog';

type Stock = Pick<Ingredient, 'quantity' | 'unit'> & { batches: Pick<Batch, 'container' | 'size'>[] };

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
 * How much one press of a button takes out or adds: a whole pack while they are all alike and none is opened, otherwise
 * what leads to the next round quantity.
 */
export function stockStep({ quantity, unit, batches }: Stock, button: 'minus' | 'plus') {
	if (unit === 'piece') {
		return 1;
	}

	const [first] = batches;

	if (
		first?.size &&
		batches.every(({ size }) => size === first.size) &&
		containerCount({ ...first, quantity }) !== null
	) {
		return first.size;
	}

	return button === 'minus' ? quantity - roundQuantityBelow(quantity) : roundQuantityAbove(quantity) - quantity;
}
