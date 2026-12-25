import { test } from '@japa/runner';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { aisleOf } from '#inventory/domain/aisle';
import { addAmounts, ShoppingItem } from '#inventory/domain/shopping_item';
import { purchaseAmount } from '#recipes/domain/recipe_amount';

const FLOUR = {
	id: 'flour',
	name: 'Farine',
	unit: 'kg',
	category: 'starches',
	state: 'dry',
	lowStockThreshold: 0,
	lastBatchQuantity: 2,
} as const;

test.group('Shopping item', () => {
	test('suggests the last purchase, then the threshold, then a usual amount', ({ assert }) => {
		const householdId = HouseholdIdentifier.generate();
		const neverBought = { ...FLOUR, lastBatchQuantity: null };

		assert.equal(ShoppingItem.forProduct(householdId, FLOUR).quantity, 2);
		assert.equal(ShoppingItem.forProduct(householdId, { ...neverBought, lowStockThreshold: 3 }).quantity, 3);
		assert.equal(ShoppingItem.forProduct(householdId, neverBought).quantity, 1);
		assert.equal(ShoppingItem.forProduct(householdId, { ...neverBought, unit: 'g' }).quantity, 500);
	});

	test('counts an amount in the unit of the pantry when it can', ({ assert }) => {
		const householdId = HouseholdIdentifier.generate();

		const weighed = ShoppingItem.forProduct(householdId, FLOUR, { quantity: 320, unit: 'g' });
		const counted = ShoppingItem.forProduct(householdId, FLOUR, { quantity: 3, unit: 'piece' });

		assert.deepEqual([weighed.quantity, weighed.unit], [0.32, 'kg']);
		assert.deepEqual([counted.quantity, counted.unit], [2, 'kg']);
	});

	test('keeps the state of a common product in its own category only', ({ assert }) => {
		const householdId = HouseholdIdentifier.generate();

		const canned = ShoppingItem.unlinked(householdId, { name: 'Haricots verts', category: 'canned' }, 'fr');
		const frozen = ShoppingItem.unlinked(householdId, { name: 'Épinards surgelés', category: 'vegetables' }, 'fr');

		const asked = ShoppingItem.unlinked(
			householdId,
			{ name: 'Haricots verts', category: 'canned', state: 'fresh' },
			'fr',
		);

		assert.equal(canned.state, 'dry');
		assert.equal(frozen.state, 'frozen');
		assert.equal(asked.state, 'fresh');
	});

	test('adds up the amounts that measure the same thing', ({ assert }) => {
		const half = { quantity: 0.5, unit: 'kg' } as const;

		assert.deepEqual(addAmounts(half, { quantity: 200, unit: 'g' }), { quantity: 0.7, unit: 'kg' });
		assert.deepEqual(addAmounts(half, { quantity: 2, unit: 'piece' }), half);
		assert.deepEqual(addAmounts(undefined, half), half);
		assert.isUndefined(addAmounts());
	});

	test('brings the default state along with a new category only', ({ assert }) => {
		const basil = ShoppingItem.unlinked(HouseholdIdentifier.generate(), { name: 'basilic' }, 'fr');

		assert.equal(basil.state, 'fresh');
		assert.containsSubset(basil.with({ category: 'spices' }), { value: { state: 'fresh' } });
		assert.containsSubset(basil.with({ category: 'canned' }), { value: { state: 'dry' } });
	});

	test('converts a purchase to the unit of the pantry, or refuses it', ({ assert }) => {
		const flour = ShoppingItem.forProduct(HouseholdIdentifier.generate(), FLOUR);

		assert.containsSubset(flour.with({ quantity: 500, unit: 'g' }), {
			value: { quantity: 0.5, unit: 'kg' },
		});
		assert.containsSubset(flour.with({ quantity: 2, unit: 'packet' }), {
			error: { type: 'incompatible_unit' },
		});
		assert.containsSubset(flour.with({ quantity: 0 }), {
			error: { type: 'invalid_purchase_quantity' },
		});
	});

	test('sends frozen food and dried fruits to their own aisles', ({ assert }) => {
		assert.equal(aisleOf('vegetables', 'fresh'), 'produce');
		assert.equal(aisleOf('vegetables', 'frozen'), 'frozen');
		assert.equal(aisleOf('fruits', 'dry'), 'grocery');
		assert.equal(aisleOf('fish', 'fresh'), 'chilled');
	});

	test('reads what to buy in the amounts of a recipe', ({ assert }) => {
		assert.deepEqual(purchaseAmount(20, 'cL'), { quantity: 200, unit: 'mL' });
		assert.deepEqual(purchaseAmount(1.5, null), { quantity: 2, unit: 'piece' });
		assert.isNull(purchaseAmount(2, 'c. à s.'));
		assert.isNull(purchaseAmount(null, null));
	});
});
