import { test } from '@japa/runner';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { aisleOf } from '#inventory/domain/aisle';
import { addAmounts } from '#inventory/domain/amount';
import { NO_PACK } from '#inventory/domain/ingredient';
import { ShoppingItem } from '#inventory/domain/shopping_item';
import { purchaseAmount } from '#recipes/domain/recipe_amount';

const FLOUR = {
	id: 'flour',
	name: 'Farine',
	unit: 'g',
	category: 'starches',
	state: 'dry',
	lowStockThreshold: 0,
	lastBatchQuantity: 2000,
	lastPack: { container: 'packet', size: 1000, sizeUnit: 'g' },
} as const;

test.group('Shopping item', () => {
	test('suggests the last purchase, then enough packs for the threshold, then a usual amount', ({ assert }) => {
		const householdId = HouseholdIdentifier.generate();
		const neverBought = { ...FLOUR, lastBatchQuantity: null };
		const loose = { ...neverBought, lastPack: NO_PACK };
		const packet = { unit: 'g', container: 'packet', size: 1000 };

		assert.deepEqual(ShoppingItem.forProduct(householdId, FLOUR).amount, { ...packet, quantity: 2000 });
		assert.deepEqual(ShoppingItem.forProduct(householdId, { ...neverBought, lowStockThreshold: 1200 }).amount, {
			...packet,
			quantity: 2000,
		});
		assert.deepEqual(ShoppingItem.forProduct(householdId, neverBought).amount, { ...packet, quantity: 1000 });
		assert.equal(ShoppingItem.forProduct(householdId, { ...loose, lowStockThreshold: 300 }).quantity, 300);
		assert.equal(ShoppingItem.forProduct(householdId, loose).quantity, 500);
		assert.equal(ShoppingItem.forProduct(householdId, { ...loose, unit: 'piece' }).quantity, 1);
	});

	test('counts an amount in the unit of the pantry only', ({ assert }) => {
		const householdId = HouseholdIdentifier.generate();
		const asked = { quantity: 320, unit: 'g', container: null, size: null } as const;

		const weighed = ShoppingItem.forProduct(householdId, FLOUR, asked);
		const counted = ShoppingItem.forProduct(householdId, FLOUR, { ...asked, quantity: 3, unit: 'piece' });

		assert.deepEqual(weighed.amount, asked);
		assert.deepEqual([counted.quantity, counted.unit], [2000, 'g']);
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
		const loose = { quantity: 500, unit: 'g', container: null, size: null } as const;
		const jars = { quantity: 840, unit: 'g', container: 'jar', size: 420 } as const;

		assert.deepEqual(addAmounts(jars, jars), { ...jars, quantity: 1680 });
		assert.deepEqual(addAmounts(jars, loose), { ...loose, quantity: 1340 });
		assert.deepEqual(addAmounts(loose, { ...loose, quantity: 2, unit: 'piece' }), loose);
		assert.deepEqual(addAmounts(undefined, loose), loose);
		assert.isUndefined(addAmounts());
	});

	test('brings the default state along with a new category only', ({ assert }) => {
		const basil = ShoppingItem.unlinked(HouseholdIdentifier.generate(), { name: 'basilic' }, 'fr');

		assert.equal(basil.state, 'fresh');
		assert.containsSubset(basil.with({ category: 'spices' }), { value: { state: 'fresh' } });
		assert.containsSubset(basil.with({ category: 'canned' }), { value: { state: 'dry' } });
	});

	test('changes an amount as a whole, or refuses a pack nothing counts', ({ assert }) => {
		const flour = ShoppingItem.forProduct(HouseholdIdentifier.generate(), FLOUR);

		assert.containsSubset(flour.with({ quantity: 3000 }), { value: { size: 1000, container: 'packet' } });
		assert.containsSubset(flour.with({ quantity: 2, unit: 'piece' }), { value: { container: null, size: null } });
		assert.containsSubset(flour.with({ quantity: 500, container: null }), { value: { size: null, unit: 'g' } });
		assert.containsSubset(flour.with({ size: null }), { error: { type: 'invalid_pack' } });
		assert.containsSubset(flour.with({ unit: 'piece', container: 'packet', size: 500 }), {
			error: { type: 'invalid_pack' },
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
