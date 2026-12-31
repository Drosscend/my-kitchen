import '@japa/assert';
import { test } from '@japa/runner';
import { packsOf, totalAmount } from '#core/quantity';

const jar = { quantity: 420, unit: 'g', container: 'jar', size: 420 };
const loose = { quantity: 500, unit: 'g', container: null, size: null };
const packets = { quantity: 3, unit: 'piece', container: 'packet', size: null };

test.group('Total amount', () => {
	test('weighs what has a weight, and counts the rest', ({ assert }) => {
		assert.deepEqual(totalAmount([jar, loose]), { quantity: 920, unit: 'g', container: null });
		assert.deepEqual(totalAmount([packets, packets]), { quantity: 6, unit: 'piece', container: 'packet' });
		assert.deepEqual(totalAmount([packets, { ...jar, quantity: 840 }]), {
			quantity: 5,
			unit: 'piece',
			container: null,
		});
	});

	test('links nothing between pieces and a loose weight, nor between grams and millilitres', ({ assert }) => {
		assert.isNull(totalAmount([packets, loose]));
		assert.isNull(totalAmount([loose, { ...loose, unit: 'mL' }]));
		assert.isNull(totalAmount([]));
	});
});

test.group('Packs', () => {
	test('counts containers of one size, whatever the number of batches', ({ assert }) => {
		assert.deepEqual(packsOf([jar, { ...jar, quantity: 840 }]), {
			container: 'jar',
			count: 3,
			openedCount: 0,
			size: 420,
		});
	});

	test('gives no size once two differ', ({ assert }) => {
		assert.deepEqual(packsOf([jar, { ...jar, quantity: 250, size: 250 }]), {
			container: 'jar',
			count: 2,
			openedCount: 0,
			size: null,
		});
	});

	test('tells the opened containers, even when they add up to a full one', ({ assert }) => {
		const half = { ...jar, quantity: 210 };

		assert.deepEqual(packsOf([half, half]), { container: 'jar', count: 2, openedCount: 2, size: null });
		assert.deepEqual(packsOf([{ ...jar, quantity: 600 }]), {
			container: 'jar',
			count: 2,
			openedCount: 1,
			size: null,
		});
	});

	test('counts nothing loose, without a size or in several kinds of containers', ({ assert }) => {
		assert.isNull(packsOf([jar, loose]));
		assert.isNull(packsOf([packets]));
		assert.isNull(packsOf([jar, { ...jar, container: 'packet' }]));
		assert.isNull(packsOf([]));
	});
});
