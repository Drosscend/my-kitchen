import '@japa/assert';
import { test } from '@japa/runner';
import { stockStep } from './stock_step.js';

const LOOSE = { container: null, size: null };
const JAR = { container: 'jar', size: 420 } as const;

function pressed(quantity: number, button: 'minus' | 'plus', times: number) {
	const quantities = [quantity];

	for (let press = 0; press < times; press++) {
		const current = quantities.at(-1) ?? 0;
		const step = stockStep({ quantity: current, unit: 'g', batches: [LOOSE] }, button);
		quantities.push(button === 'minus' ? current - step : current + step);
	}

	return quantities;
}

test.group('Stock step', () => {
	test('goes through the same round quantities both ways', ({ assert }) => {
		const down = [700, 600, 500, 450, 400, 350, 300, 250, 200, 150, 100, 50, 40, 30, 20, 10, 5, 0];

		assert.deepEqual(pressed(700, 'minus', down.length - 1), down);
		assert.deepEqual(pressed(0, 'plus', down.length - 1), down.toReversed());
	});

	test('leads an odd quantity to the nearest round one', ({ assert }) => {
		assert.deepEqual(pressed(437, 'minus', 2), [437, 400, 350]);
		assert.deepEqual(pressed(437, 'plus', 2), [437, 450, 500]);
		assert.deepEqual(pressed(3, 'minus', 1), [3, 0]);
	});

	test('counts by whole packs until one is opened or differs', ({ assert }) => {
		assert.equal(stockStep({ quantity: 840, unit: 'g', batches: [JAR, JAR] }, 'minus'), 420);
		assert.equal(stockStep({ quantity: 420, unit: 'g', batches: [JAR] }, 'plus'), 420);
		assert.equal(stockStep({ quantity: 700, unit: 'g', batches: [JAR, JAR] }, 'minus'), 100);
		assert.equal(stockStep({ quantity: 840, unit: 'g', batches: [JAR, LOOSE] }, 'minus'), 40);
	});

	test('counts pieces one by one', ({ assert }) => {
		assert.equal(stockStep({ quantity: 60, unit: 'piece', batches: [LOOSE] }, 'minus'), 1);
	});
});
