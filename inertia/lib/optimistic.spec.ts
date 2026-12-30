import '@japa/assert';
import { test } from '@japa/runner';
import { withItemChanged, withItemRemoved } from './optimistic.js';

const items = [
	{ id: 'milk', taken: null },
	{ id: 'bread', taken: null },
];

const AMOUNT = { quantity: 1, unit: 'piece', container: null, size: null } as const;

test.group('Optimistic lists', () => {
	test('changes or removes one item and leaves the others', ({ assert }) => {
		const ticked = withItemChanged('items', 'milk', (item) => ({ ...item, taken: AMOUNT }))({ items });
		const removed = withItemRemoved('items', 'milk')({ items });

		assert.deepEqual(ticked, { items: [{ id: 'milk', taken: AMOUNT }, items[1]] });
		assert.deepEqual(removed, { items: [items[1]] });
	});
});
