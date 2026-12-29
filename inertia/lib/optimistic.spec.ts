import '@japa/assert';
import { test } from '@japa/runner';
import { withItemChanged, withItemRemoved } from './optimistic.js';

const items = [
	{ id: 'milk', isInBasket: false },
	{ id: 'bread', isInBasket: false },
];

test.group('Optimistic lists', () => {
	test('changes or removes one item and leaves the others', ({ assert }) => {
		const ticked = withItemChanged('items', 'milk', (item) => ({ ...item, isInBasket: true }))({ items });
		const removed = withItemRemoved('items', 'milk')({ items });

		assert.deepEqual(ticked, { items: [{ id: 'milk', isInBasket: true }, items[1]] });
		assert.deepEqual(removed, { items: [items[1]] });
	});
});
