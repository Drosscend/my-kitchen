import '@japa/assert';
import { test } from '@japa/runner';
import { type Amount } from './amount_choice.js';
import { countOfThreshold, packOfThreshold, thresholdOfCount, thresholdPacks } from './threshold_packs.js';

const LOOSE: Amount = { quantity: 500, unit: 'g', container: null, size: null };

function boxes(count: number, size: number): Amount {
	return { quantity: count * size, unit: 'g', container: 'box', size };
}

function packsOf(batches: Amount[], usualAmount = LOOSE) {
	return thresholdPacks({ unit: 'g', usualAmount, batches });
}

test.group('Threshold packs', () => {
	test('offers each pack in stock once, the one holding most of it first', ({ assert }) => {
		const packs = packsOf([boxes(1, 100), boxes(2, 400), LOOSE, boxes(3, 400)], boxes(1, 100));

		assert.deepEqual(packs, [
			{ unit: 'g', container: 'box', size: 400 },
			{ unit: 'g', container: 'box', size: 100 },
		]);
	});

	test('tells two containers of the same size apart', ({ assert }) => {
		assert.lengthOf(packsOf([boxes(2, 400), { ...boxes(1, 400), container: 'jar' }]), 2);
	});

	test('keeps the whole size of an opened pack', ({ assert }) => {
		assert.deepEqual(packsOf([{ ...boxes(1, 400), quantity: 250 }]), [{ unit: 'g', container: 'box', size: 400 }]);
	});

	test('falls back on the last purchase only once the shelf is empty', ({ assert }) => {
		assert.lengthOf(packsOf([], boxes(1, 400)), 1);
		assert.isEmpty(packsOf([LOOSE], boxes(1, 400)));
	});

	test('offers no pack without a size, nor for a product counted in pieces', ({ assert }) => {
		const unsized: Amount = { quantity: 3, unit: 'piece', container: 'box', size: null };

		assert.isEmpty(thresholdPacks({ unit: 'piece', usualAmount: unsized, batches: [unsized, boxes(1, 400)] }));
	});

	test('forgets the last purchase once the product is counted in another unit', ({ assert }) => {
		assert.isEmpty(thresholdPacks({ unit: 'mL', usualAmount: boxes(1, 400), batches: [] }));
	});

	test('reads a threshold in the first pack it fills, or by weight', ({ assert }) => {
		const packs = packsOf([boxes(5, 400), boxes(1, 100)]);

		assert.equal(packOfThreshold(1600, packs)?.size, 400);
		assert.equal(packOfThreshold(1500, packs)?.size, 100);
		assert.equal(packOfThreshold(0, packs)?.size, 400);
		assert.isNull(packOfThreshold(1550, packs));
	});

	test('converts between a count and a weight', ({ assert }) => {
		const [pack] = packsOf([boxes(5, 400)]);

		assert.equal(thresholdOfCount(4, pack), 1600);
		assert.equal(countOfThreshold(1600, pack), 4);
		assert.equal(countOfThreshold(1600, null), 1600);
	});
});
