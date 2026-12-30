import '@japa/assert';
import { test } from '@japa/runner';
import { withItemChanged, withItemPlaced, withItemRemoved } from './optimistic.js';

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

	test('places an item after another, or first in an aisle', ({ assert }) => {
		const tomatoes = { id: 'tomatoes', aisle: 'produce' };
		const steaks = { id: 'steaks', aisle: 'chilled' };
		const milk = { id: 'milk', aisle: 'chilled' };
		const props = { items: [tomatoes, steaks, milk] };

		assert.deepEqual(withItemPlaced('milk', 'chilled', null)(props), { items: [tomatoes, milk, steaks] });
		assert.deepEqual(withItemPlaced('steaks', 'chilled', 'milk')(props), { items: [tomatoes, milk, steaks] });
		assert.deepEqual(withItemPlaced('milk', 'produce', 'tomatoes')(props), {
			items: [tomatoes, { ...milk, aisle: 'produce' }, steaks],
		});
		assert.deepEqual(withItemPlaced('tomatoes', 'frozen', null)(props), {
			items: [steaks, milk, { ...tomatoes, aisle: 'frozen' }],
		});
	});
});
