import '@japa/assert';
import { test } from '@japa/runner';
import { amountOfChoice, choiceOf, countsFor, sizesFor, typedSize, withKind } from './amount_choice.js';

const JARS = { quantity: 840, unit: 'g', container: 'jar', size: 420 } as const;

test.group('Amount choice', () => {
	test('reads an amount as it is said, and gives it back', ({ assert }) => {
		const amounts = [
			JARS,
			{ quantity: 3, unit: 'piece', container: 'packet', size: null },
			{ quantity: 4, unit: 'piece', container: null, size: null },
			{ quantity: 137, unit: 'g', container: null, size: null },
		] as const;

		assert.deepEqual(choiceOf(JARS), { count: 2, kind: 'jar', size: 420, sizeUnit: 'g' });
		assert.deepEqual(
			amounts.map((amount) => amountOfChoice(choiceOf(amount))),
			[...amounts],
		);
	});

	test('weighs an opened jar', ({ assert }) => {
		assert.deepEqual(choiceOf({ ...JARS, quantity: 320 }), { count: 1, kind: 'loose', size: 320, sizeUnit: 'g' });
	});

	test('offers what is already chosen among the usual values', ({ assert }) => {
		const odd = { count: 1.5, kind: 'jar', size: 137, sizeUnit: 'g' } as const;

		assert.deepEqual(countsFor(odd).slice(0, 3), [1, 1.5, 2]);
		assert.deepEqual(sizesFor(odd).slice(0, 4), [null, 100, 137, 190]);
	});

	test('gives a new container a size only when the product is already weighed', ({ assert }) => {
		const pieces = choiceOf({ quantity: 2, unit: 'piece', container: null, size: null });

		assert.deepEqual(withKind(pieces, 'jar', null), { count: 2, kind: 'jar', size: null, sizeUnit: 'g' });
		assert.deepEqual(withKind(pieces, 'bottle', null).sizeUnit, 'mL');
		assert.deepEqual(withKind(pieces, 'jar', 'g'), { count: 2, kind: 'jar', size: 420, sizeUnit: 'g' });
	});

	test('keeps the size already chosen from one container to another', ({ assert }) => {
		const bottles = { count: 2, kind: 'bottle', size: 750, sizeUnit: 'mL' } as const;
		const loose = { count: 1, kind: 'loose', size: 1370, sizeUnit: 'g' } as const;

		assert.deepEqual(withKind(bottles, 'jar', null), { ...bottles, kind: 'jar' });
		assert.deepEqual(withKind(bottles, 'jar', 'g'), { ...bottles, kind: 'jar' });
		assert.isNull(withKind(loose, 'jar', null).size);
	});

	test('keeps the count when the product becomes loose', ({ assert }) => {
		const jars = { count: 3, kind: 'jar', size: 420, sizeUnit: 'g' } as const;

		assert.deepEqual(withKind(jars, 'loose', null), { count: 3, kind: 'loose', size: 500, sizeUnit: 'g' });
	});

	test('reads a typed size in the unit people write', ({ assert }) => {
		assert.deepEqual(typedSize('1,5 kg', 'mL'), { size: 1500, sizeUnit: 'g' });
		assert.deepEqual(typedSize('75cL', 'g'), { size: 750, sizeUnit: 'mL' });
		assert.deepEqual(typedSize('137', 'g'), { size: 137, sizeUnit: 'g' });
		assert.isNull(typedSize('', 'g'));
		assert.isNull(typedSize('3 pommes', 'g'));
		assert.isNull(typedSize('0', 'g'));
	});
});
