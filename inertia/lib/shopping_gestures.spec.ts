import '@japa/assert';
import { test } from '@japa/runner';
import { type Gesture } from '~/lib/offline_rules';
import { changesOf } from './shopping_gestures.js';

const ONE = { quantity: 1, unit: 'piece', container: null, size: null } as const;
const BUTTER = { name: 'Beurre doux', aliases: ['beurre'], category: 'dairy', state: 'fresh' };

const LIST = {
	errors: {},
	household: { id: 'home' },
	catalog: { categories: [{ value: 'dairy', aisles: { fresh: 'chilled', frozen: 'frozen', dry: 'grocery' } }] },
	commonProducts: [{ ...BUTTER, quantity: 250, unit: 'g', container: null, size: null }],
	pantry: [],
	items: [{ id: 'milk', name: 'Lait', state: 'fresh', aisle: 'chilled', taken: ONE, wanted: ONE }],
};

function itemsAfterAsking(name: string): object[] {
	const gesture = { id: 'gesture', route: 'shopping.store', params: { household: 'home' }, data: { name } } as const;
	const changes = changesOf(LIST, gesture satisfies Omit<Gesture, 'method' | 'url'>);

	// SAFETY: This gesture changes the items.
	return changes?.items as object[];
}

test.group('Shopping list without the server', () => {
	test('puts a new item in the aisle of its product, with its usual quantity', ({ assert }) => {
		assert.containsSubset(itemsAfterAsking('beurre').at(-1), {
			id: 'gesture',
			aisle: 'chilled',
			wanted: { quantity: 250 },
		});

		assert.containsSubset(itemsAfterAsking('Piment').at(-1), { aisle: 'other', wanted: ONE });
	});

	test('lists an item once, and takes it out of the basket when it is asked for again', ({ assert }) => {
		assert.deepEqual(itemsAfterAsking('lait'), [{ ...LIST.items[0], taken: null }]);
	});
});
