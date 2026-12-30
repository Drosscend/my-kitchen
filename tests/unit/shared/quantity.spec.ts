import '@japa/assert';
import { test } from '@japa/runner';
import { totalAmount } from '#core/quantity';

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
