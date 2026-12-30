import '@japa/assert';
import { test } from '@japa/runner';
import { type RecipePantryIngredient } from './shopping_types.js';
import { forServings, takeable } from './take_out.js';

const GRAMS = { quantity: 150, unit: 'g', container: null, size: null } as const;

function ingredient(changes: Partial<RecipePantryIngredient>): RecipePantryIngredient {
	return {
		ref: 'onion',
		name: 'Oignons',
		amount: 150,
		unit: 'g',
		used: GRAMS,
		product: { id: 'onions', name: 'Oignons', quantity: 600, unit: 'g' },
		isSuggested: false,
		isMeasured: true,
		isInStock: true,
		isListed: false,
		...changes,
	};
}

test.group('Taking out', () => {
	test('leaves out spoons, unknown products and empty shelves', ({ assert }) => {
		const taken = takeable([
			ingredient({}),
			ingredient({ ref: 'oil', isMeasured: false, used: null }),
			ingredient({ ref: 'salt', product: null, used: null }),
			ingredient({ ref: 'cream', product: { id: 'cream', name: 'Crème', quantity: 0, unit: 'mL' } }),
			ingredient({ ref: 'carrot', used: null }),
		]);

		assert.deepEqual(
			taken.map(({ ref }) => ref),
			['onion', 'carrot'],
		);
	});

	test('follows the servings, in whole grams', ({ assert }) => {
		assert.equal(forServings(GRAMS, 3, 4).quantity, 113);
		assert.equal(forServings({ ...GRAMS, quantity: 2 }, 1, 4).quantity, 0.5);
		assert.equal(forServings({ ...GRAMS, quantity: 1, unit: 'piece' }, 6, 4).quantity, 1.5);
	});
});
