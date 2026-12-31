import '@japa/assert';
import { test } from '@japa/runner';
import { nameRecognizer } from '#core/text';
import { type CommonProduct, type Ingredient } from './catalog.js';
import { inState, recognizeProduct, suggestProducts } from './product.js';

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
		expiryKind: null,
		...changes,
	};
}

const COMMON_PRODUCTS = [
	common('Beurre doux', { aliases: ['beurre'] }),
	common('Beurre demi-sel'),
	common('Œufs', { quantity: 6, unit: 'piece', expiryKind: 'best_before' }),
	common('Pâtes', { category: 'starches', state: 'dry', quantity: 500 }),
	common('Pâté', { category: 'meat' }),
	common('Lasagnes', { category: 'meals', quantity: 800 }),
	common('Citrons', { category: 'fruits' }),
];

const recognize = nameRecognizer(COMMON_PRODUCTS, 'fr');

test.group('Product', () => {
	test('suggests the pantry first, without repeating what it already keeps', ({ assert }) => {
		const suggestions = suggestProducts('beurre', [ingredient('Beurre doux')], COMMON_PRODUCTS, recognize);

		assert.deepEqual(
			suggestions.map((product) => [product.name, product.ingredient?.id ?? null]),
			[
				['Beurre doux', 'Beurre doux:fresh'],
				['Beurre demi-sel', null],
			],
		);
		assert.lengthOf(suggestProducts(' ', [ingredient('Beurre doux')], COMMON_PRODUCTS, recognize), 0);
	});

	test('recognizes "{name}" as {category}')
		.with([
			{ name: 'oeuf', category: 'dairy', quantity: 6 },
			{ name: 'beurre', category: 'dairy', quantity: 250 },
			{ name: 'pâté', category: 'meat', quantity: 250 },
			{ name: 'PATES', category: 'starches', quantity: 500 },
			{ name: 'Lasagnes maison', category: 'meals', quantity: 800 },
		])
		.run(({ assert }, { name, category, quantity }) => {
			assert.containsSubset(recognizeProduct(name, [], recognize), {
				name,
				category,
				amount: { quantity },
				ingredient: null,
			});
		});

	test('leaves the category of "{$self}" to choose')
		.with(['Gomasio', 'Tarte au citron'])
		.run(({ assert }, name) => {
			assert.containsSubset(recognizeProduct(` ${name} `, [], recognize), {
				name,
				category: '',
				amount: { quantity: 1, unit: 'piece' },
			});
		});

	test('restocks the ingredient in its usual state with its last purchase', ({ assert }) => {
		const pantry = [ingredient('Beurre doux', 'frozen'), ingredient('Beurre doux')];
		const butter = recognizeProduct('beurre doux', pantry, recognize);

		assert.equal(butter.ingredient?.id, 'Beurre doux:fresh');
		assert.equal(butter.amount.quantity, 250);
		assert.equal(recognizeProduct('beurre doux', pantry.slice(0, 1), recognize).state, 'frozen');
	});

	test('targets another ingredient in another state', ({ assert }) => {
		const pantry = [ingredient('Beurre doux', 'frozen'), ingredient('Beurre doux')];
		const butter = recognizeProduct('Beurre doux', pantry, recognize);

		assert.equal(inState(butter, 'frozen', pantry, recognize).ingredient?.id, 'Beurre doux:frozen');
		assert.containsSubset(inState(butter, 'dry', pantry, recognize), {
			name: 'Beurre doux',
			state: 'dry',
			ingredient: null,
		});
	});
});
