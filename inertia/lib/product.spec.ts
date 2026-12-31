import '@japa/assert';
import { test } from '@japa/runner';
import { type CommonProduct, type Ingredient } from './catalog.js';
import { findStocked, inState, newProduct, suggestProducts } from './product.js';

function ingredient(name: string, state: Ingredient['state'] = 'fresh'): Ingredient {
	return {
		id: `${name}:${state}`,
		name,
		quantity: 500,
		unit: 'g',
		category: 'dairy',
		state,
		lowStockThreshold: 0,
		container: null,
		usualAmount: { quantity: 250, unit: 'g', container: null, size: null },
		updatedAt: '2026-12-12T08:00:00.000Z',
		price: null,
		isLowStock: false,
		isPerishable: true,
		expiresOn: null,
		expiryStatus: 'none',
		isUrgent: false,
		urgency: 0,
		daysLeft: null,
		defaultExpiryKind: 'use_by',
		batches: [],
	};
}

function common(name: string, changes: Partial<CommonProduct> = {}): CommonProduct {
	return {
		name,
		aliases: [],
		category: 'dairy',
		state: 'fresh',
		quantity: 250,
		unit: 'g',
		container: null,
		size: null,
		...changes,
	};
}

const COMMON_PRODUCTS = [common('Beurre doux', { aliases: ['beurre'] }), common('Beurre demi-sel')];

test.group('Product', () => {
	test('suggests the pantry first, without repeating what it already keeps', ({ assert }) => {
		const suggestions = suggestProducts('beurre', [ingredient('Beurre doux')], COMMON_PRODUCTS);

		assert.deepEqual(
			suggestions.map((product) => [product.name, product.ingredient?.id ?? null]),
			[
				['Beurre doux', 'Beurre doux:fresh'],
				['Beurre demi-sel', null],
			],
		);
		assert.lengthOf(suggestProducts(' ', [ingredient('Beurre doux')], COMMON_PRODUCTS), 0);
	});

	test('leaves the category of an unknown product to choose', ({ assert }) => {
		assert.containsSubset(newProduct(' Bidule ', null), {
			name: 'Bidule',
			category: '',
			amount: { quantity: 1, unit: 'piece' },
			ingredient: null,
		});
	});

	test('restocks the ingredient in its usual state with its last purchase', ({ assert }) => {
		const pantry = [ingredient('Beurre doux', 'frozen'), ingredient('Beurre doux')];
		const butter = findStocked('beurre doux', pantry);

		assert.equal(butter?.ingredient?.id, 'Beurre doux:fresh');
		assert.equal(butter?.amount.quantity, 250);
		assert.equal(findStocked('beurre doux', pantry.slice(0, 1))?.state, 'frozen');
	});

	test('targets another ingredient in another state', ({ assert }) => {
		const pantry = [ingredient('Beurre doux', 'frozen'), ingredient('Beurre doux')];
		const butter = newProduct('Beurre doux', null);

		assert.equal(inState(butter, 'frozen', pantry).ingredient?.id, 'Beurre doux:frozen');
		assert.containsSubset(inState(butter, 'dry', pantry), {
			name: 'Beurre doux',
			state: 'dry',
			ingredient: null,
		});
	});
});
