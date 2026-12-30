import { test } from '@japa/runner';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { aisleOf } from '#inventory/domain/aisle';
import { addAmounts, amountOf, changedAmount } from '#inventory/domain/amount';
import { ShoppingItem } from '#inventory/domain/shopping_item';
import { placesAfterMove, placesWith } from '#inventory/domain/shopping_place';
import { recipeAmount } from '#recipes/domain/recipe_amount';
import type { IngredientCategory } from '#inventory/domain/catalog';

const FLOUR = {
	id: 'flour',
	name: 'Farine',
	category: 'starches',
	state: 'dry',
} as const;

test.group('Shopping item', () => {
	test('never guesses a quantity, and keeps the one it is given', ({ assert }) => {
		const householdId = HouseholdIdentifier.generate();
		const three = { quantity: 3, unit: 'piece', container: null, size: null } as const;
		const flour = ShoppingItem.forProduct(householdId, FLOUR);
		const milk = ShoppingItem.unlinked(householdId, { name: 'Lait' }, 'fr', []);

		assert.isNull(flour.wanted);
		assert.isNull(milk.wanted);
		assert.deepEqual(ShoppingItem.forProduct(householdId, FLOUR, three).wanted, three);
	});

	test('leaves the basket when it is asked for again, with a quantity if it had none', ({ assert }) => {
		const three = { quantity: 3, unit: 'piece', container: null, size: null } as const;
		const taken = ShoppingItem.forProduct(HouseholdIdentifier.generate(), FLOUR).with({ taken: three });
		const asked = taken.backToList(three);

		assert.deepEqual([taken.wanted, taken.taken], [null, three]);
		assert.deepEqual([asked.wanted, asked.taken], [three, null]);
		assert.deepEqual(asked.backToList({ ...three, quantity: 9 }).wanted, three);
	});

	test('keeps the state of a common product in its own category only', ({ assert }) => {
		const householdId = HouseholdIdentifier.generate();

		const canned = ShoppingItem.unlinked(householdId, { name: 'Haricots verts', category: 'canned' }, 'fr', []);
		const frozen = ShoppingItem.unlinked(householdId, { name: 'Épinards surgelés', category: 'vegetables' }, 'fr', []);

		const asked = ShoppingItem.unlinked(
			householdId,
			{ name: 'Haricots verts', category: 'canned', state: 'fresh' },
			'fr',
			[],
		);

		assert.equal(canned.state, 'dry');
		assert.equal(frozen.state, 'frozen');
		assert.equal(asked.state, 'fresh');
	});

	test('files an uncommon product with the closest one of the pantry', ({ assert }) => {
		const householdId = HouseholdIdentifier.generate();

		const products: { name: string; category: IngredientCategory }[] = [
			{ name: 'Gomasio', category: 'spices' },
			{ name: 'Champignons', category: 'vegetables' },
			{ name: 'Lait', category: 'drinks' },
		];

		const gomasio = ShoppingItem.unlinked(householdId, { name: 'gomasio aux algues' }, 'fr', products);
		const mushrooms = ShoppingItem.unlinked(householdId, { name: 'champignons des champs' }, 'fr', products);
		const soup = ShoppingItem.unlinked(householdId, { name: 'Soupe de champignons' }, 'fr', products);
		const asked = ShoppingItem.unlinked(householdId, { name: 'Gomasio', category: 'other' }, 'fr', products);
		const milk = ShoppingItem.unlinked(householdId, { name: 'Lait de coco bio' }, 'fr', products);
		const yuzu = ShoppingItem.unlinked(householdId, { name: 'Yuzu' }, 'fr', products);

		assert.containsSubset(gomasio, {
			name: 'Gomasio aux algues',
			category: 'spices',
			state: 'dry',
			ingredientId: null,
		});
		assert.equal(mushrooms.category, 'vegetables');
		assert.equal(soup.category, 'other');
		assert.equal(asked.category, 'other');
		assert.equal(milk.category, 'canned');
		assert.equal(yuzu.category, 'other');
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
		const basil = ShoppingItem.unlinked(HouseholdIdentifier.generate(), { name: 'basilic' }, 'fr', []);

		assert.equal(basil.state, 'fresh');
		assert.containsSubset(basil.with({ category: 'spices' }), { state: 'fresh' });
		assert.containsSubset(basil.with({ category: 'canned' }), { state: 'dry' });
	});

	test('changes an amount as a whole, or refuses a pack nothing counts', ({ assert }) => {
		const packets = { quantity: 2000, unit: 'g', container: 'packet', size: 1000 } as const;

		assert.containsSubset(changedAmount(packets, { quantity: 3000 }), { value: { size: 1000, container: 'packet' } });
		assert.containsSubset(changedAmount(packets, { quantity: 2, unit: 'piece' }), {
			value: { container: null, size: null },
		});
		assert.containsSubset(changedAmount(packets, { container: null }), { value: { size: null, unit: 'g' } });
		assert.containsSubset(changedAmount(packets, { size: null }), { error: { type: 'invalid_pack' } });
		assert.containsSubset(amountOf({ quantity: 2, unit: 'piece', container: 'packet', size: 500 }), {
			error: { type: 'invalid_pack' },
		});
	});

	test('sends frozen food and dried fruits to their own aisles', ({ assert }) => {
		assert.equal(aisleOf('vegetables', 'fresh'), 'produce');
		assert.equal(aisleOf('vegetables', 'frozen'), 'frozen');
		assert.equal(aisleOf('fruits', 'dry'), 'grocery');
		assert.equal(aisleOf('fish', 'fresh'), 'chilled');
	});

	test('places a new product after its category, even one off the list', ({ assert }) => {
		const chicken = { productKey: 'poulet', category: 'meat' } as const;
		const butter = { productKey: 'beurre', category: 'dairy' } as const;

		const places = placesWith(
			[butter, chicken],
			[
				{ name: 'Saumon', category: 'fish' },
				{ name: 'Merguez', category: 'meat' },
				{ name: 'Œufs', category: 'dairy' },
			],
		);

		assert.deepEqual(
			places.map(({ productKey }) => productKey),
			['beurre', 'oeuf', 'poulet', 'merguez', 'saumon'],
		);
	});

	test('places a new product by the category the others have now', ({ assert }) => {
		const salmonOnceMeat = { productKey: 'saumon', category: 'meat' } as const;

		const places = placesWith(
			[salmonOnceMeat],
			[
				{ name: 'Saumon', category: 'fish' },
				{ name: 'Merguez', category: 'meat' },
			],
		);

		assert.deepEqual(places, [
			{ productKey: 'merguez', category: 'meat' },
			{ productKey: 'saumon', category: 'fish' },
		]);
	});

	test('leaves together two products whose names are read alike', ({ assert }) => {
		const places = placesWith(
			[],
			[
				{ name: 'Pain', category: 'bakery' },
				{ name: 'Pâtes', category: 'starches' },
				{ name: 'Pâté', category: 'canned' },
			],
		);

		assert.lengthOf(places, 2);
		assert.deepEqual(placesAfterMove(places, 'Pâté', 'Pâtes'), places);
	});

	test('reads what to buy in the amounts of a recipe', ({ assert }) => {
		assert.containsSubset(recipeAmount(20, 'cL'), { quantity: 200, unit: 'mL' });
		assert.containsSubset(recipeAmount(1.5, null), { quantity: 1.5, unit: 'piece', container: null });
		assert.containsSubset(recipeAmount(1, 'Boîte'), { quantity: 1, unit: 'piece', container: 'box' });
		assert.isNull(recipeAmount(2, 'c. à s.'));
		assert.isNull(recipeAmount(null, null));
	});
});
