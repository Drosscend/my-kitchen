import { test } from '@japa/runner';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { aisleOf } from '#inventory/domain/aisle';
import { addAmounts, amountOf, changedAmount } from '#inventory/domain/amount';
import { Ingredient, NO_PACK, packsLeft, shortageOf, wholePacks } from '#inventory/domain/ingredient';
import { IngredientIdentifier } from '#inventory/domain/ingredient_identifier';
import { ShoppingItem, type NewShoppingItem } from '#inventory/domain/shopping_item';
import { placesAfterRename, placesWith, type ShoppingPlace } from '#inventory/domain/shopping_place';
import { recipeAmount } from '#recipes/domain/recipe_amount';
import type { IngredientCategory } from '#inventory/domain/catalog';

const FLOUR = {
	id: 'flour',
	name: 'Farine',
	category: 'starches',
	state: 'dry',
	quantity: 0,
	unit: 'g',
	lowStockThreshold: 0,
	lastPack: NO_PACK,
} as const;

function placed(name: string, category: IngredientCategory): ShoppingPlace {
	return { name, category, usualAisle: 'chilled', aisle: 'chilled' };
}

test.group('Shopping item', () => {
	test('fills in one usual purchase, whatever the stock lacks, and keeps the quantity it is given', ({ assert }) => {
		const householdId = HouseholdIdentifier.generate();
		const three = { quantity: 3, unit: 'piece', container: null, size: null } as const;
		const packet = { quantity: 1000, unit: 'g', container: 'packet', size: 1000 } as const;
		const lastPack = { container: 'packet', size: 1000, sizeUnit: 'g' } as const;
		const peppers = { ...FLOUR, quantity: 200, lowStockThreshold: 200, lastPack };
		const low = { ...peppers, lowStockThreshold: 3000 };
		const wanted = (item: ShoppingItem) => item.amountToBuy('fr');
		const named = (name: string) => wanted(ShoppingItem.unlinked(householdId, { name }, 'fr', []));

		assert.deepEqual(wanted(ShoppingItem.forProduct(householdId, peppers, 'member')), packet);
		assert.deepEqual(wanted(ShoppingItem.forProduct(householdId, low, 'member')), packet);
		assert.deepEqual(wanted(ShoppingItem.forProduct(householdId, low, 'pantry')), { ...packet, quantity: 3000 });
		assert.containsSubset(wanted(ShoppingItem.forProduct(householdId, FLOUR, 'member')), { quantity: 500, size: null });
		assert.containsSubset(named('Lait'), { quantity: 1000, unit: 'mL' });
		assert.containsSubset(named('Bidule'), { quantity: 1, unit: 'piece' });
		assert.deepEqual(wanted(ShoppingItem.forProduct(householdId, low, 'member', three)), three);
	});

	test('wants the largest of what was asked and of what the recipes need, in whole packs', ({ assert }) => {
		const lastPack = { container: 'packet', size: 1000, sizeUnit: 'g' } as const;
		const flour = { ...FLOUR, lowStockThreshold: 2000, lastPack };

		const wanted = (askedBy: 'member' | 'pantry' | null, needed: number) =>
			ShoppingItem.forProduct(HouseholdIdentifier.generate(), flour, askedBy)
				.needing({ quantity: needed, unit: 'g', container: null, size: null })
				.amountToBuy('fr').quantity;

		assert.deepEqual([wanted(null, 500), wanted('pantry', 500), wanted('member', 1500)], [1000, 2000, 2000]);
	});

	test('counts in whole packs, unless nothing links the two amounts', ({ assert }) => {
		const packet = { quantity: 1000, unit: 'g', container: 'packet', size: 1000 } as const;
		const grams = { quantity: 1200, unit: 'g', container: null, size: null } as const;
		const carrots = { quantity: 2.5, unit: 'piece', container: null, size: null } as const;

		assert.deepEqual(wholePacks(grams, packet), { ...packet, quantity: 2000 });
		assert.deepEqual(wholePacks({ ...carrots, container: 'packet' }, packet), { ...packet, quantity: 3000 });
		assert.deepEqual(wholePacks(carrots, packet), { ...carrots, quantity: 3 });
		assert.deepEqual(wholePacks(grams, { ...grams, quantity: 500 }), grams);
		assert.deepEqual(wholePacks(grams, { ...carrots, quantity: 1 }), grams);
	});

	test('counts down the packs and the pieces bought, never a loose weight', ({ assert }) => {
		const packets = { quantity: 3000, unit: 'g', container: 'packet', size: 1000 } as const;
		const grams = { quantity: 900, unit: 'g', container: null, size: null } as const;
		const eggs = { quantity: 6, unit: 'piece', container: null, size: null } as const;

		assert.deepEqual(packsLeft(packets, { ...packets, quantity: 1000 }), { ...packets, quantity: 2000 });
		assert.isNull(packsLeft({ ...packets, quantity: 1000 }, grams));
		assert.isNull(packsLeft({ ...grams, quantity: 1000 }, grams));
		assert.containsSubset(packsLeft(eggs, { ...eggs, quantity: 4 }), { quantity: 2 });
		assert.isNull(packsLeft(eggs, { ...eggs, quantity: 1, container: 'box' }));
		assert.isNull(packsLeft(eggs, grams));
	});

	test('counts what a low stock lacks in whole packs of the last purchase', ({ assert }) => {
		const jar = { container: 'jar', size: 420, sizeUnit: 'g' } as const;
		const sauce = { quantity: 400, unit: 'g', lowStockThreshold: 500, lastPack: jar } as const;
		const eggs = { quantity: 0.5, unit: 'piece', lowStockThreshold: 2, lastPack: NO_PACK } as const;

		assert.deepEqual(shortageOf(sauce), { quantity: 420, unit: 'g', container: 'jar', size: 420 });
		assert.containsSubset(shortageOf({ ...sauce, quantity: 0 }), { quantity: 840 });
		assert.deepEqual(shortageOf({ ...sauce, lastPack: NO_PACK }), {
			quantity: 100,
			unit: 'g',
			container: null,
			size: null,
		});
		assert.deepEqual(shortageOf(eggs), { quantity: 2, unit: 'piece', container: null, size: null });
		assert.containsSubset(shortageOf({ ...eggs, quantity: 0.999999 }), { quantity: 1 });
		assert.containsSubset(shortageOf({ ...eggs, quantity: 1.999999 }), { quantity: 1 });
		assert.isNull(shortageOf({ ...eggs, quantity: 2 }));
		assert.isNull(shortageOf({ ...eggs, quantity: 0, lowStockThreshold: 0 }));
	});

	test('leaves the basket when it is asked for again, with a quantity if it had none', ({ assert }) => {
		const three = { quantity: 3, unit: 'piece', container: null, size: null } as const;
		const taken = ShoppingItem.forProduct(HouseholdIdentifier.generate(), FLOUR, 'member').with({ taken: three });
		const asked = taken.backToList(three);

		assert.deepEqual([taken.askedAmount, taken.taken], [null, three]);
		assert.deepEqual([asked.askedAmount, asked.taken], [three, null]);
		assert.deepEqual(asked.backToList({ ...three, quantity: 9 }).askedAmount, three);
	});

	test('stays for the recipes that need it once nobody else asks for it', ({ assert }) => {
		const householdId = HouseholdIdentifier.generate();
		const at = new Date();
		const need = { quantity: 500, unit: 'g', container: null, size: null } as const;

		const flour = Ingredient.create({
			...FLOUR,
			id: IngredientIdentifier.generate(),
			householdId,
			unit: 'g',
			lowStockThreshold: 0,
			lastPack: NO_PACK,
			batches: [],
			createdAt: at,
			updatedAt: at,
		}).adjustedBy(200, at);

		const item = ShoppingItem.forProduct(householdId, FLOUR, 'pantry').needing(need);
		const left = item.afterRestock(flour, 200, 'purchase');

		assert.isNull(left?.askedBy);
		assert.deepEqual(left?.amountToBuy('fr'), need);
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

	test('files an item by its name, unless somebody says where it goes', ({ assert }) => {
		const householdId = HouseholdIdentifier.generate();
		const add = (item: NewShoppingItem) => ShoppingItem.unlinked(householdId, item, 'fr', []);

		assert.containsSubset(add({ name: 'soupe de champignons' }), {
			name: 'Soupe de champignons',
			category: 'meals',
			state: 'fresh',
			ingredientId: null,
		});
		assert.equal(add({ name: 'Farine', category: 'other' }).category, 'other');
		assert.equal(add({ name: 'Bidule' }).category, 'other');
		assert.containsSubset(add({ name: 'Mouchoirs', state: 'fresh' }), { category: 'household', state: 'dry' });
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
		assert.containsSubset(basil.with({ category: 'condiments' }), { state: 'fresh' });
		assert.containsSubset(basil.with({ category: 'canned' }), { state: 'dry' });
		assert.containsSubset(basil.with({ category: 'household', state: 'frozen' }), { state: 'dry' });
	});

	test('keeps under a new name the category and the state a member chose', ({ assert }) => {
		const householdId = HouseholdIdentifier.generate();
		const milk = ShoppingItem.unlinked(householdId, { name: 'Lait', category: 'drinks' }, 'fr', []);
		const beans = ShoppingItem.unlinked(householdId, { name: 'Haricots verts', state: 'frozen' }, 'fr', []);
		const typo = ShoppingItem.unlinked(householdId, { name: 'Bure' }, 'fr', []);

		assert.containsSubset(milk.renamed('Lait bio', 'fr', []), { category: 'drinks', state: 'dry' });
		assert.containsSubset(milk.renamed('Lait bio', 'fr', [placed('lait', 'drinks')]), { category: 'drinks' });
		assert.containsSubset(beans.renamed('Haricots verts extra fins', 'fr', []), { state: 'frozen' });
		assert.containsSubset(typo.renamed('beurre', 'fr', []), { name: 'Beurre', category: 'dairy', state: 'fresh' });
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
		assert.equal(aisleOf('household', 'dry'), 'household');
	});

	test('places a new product after its category, even one off the list', ({ assert }) => {
		const { places } = placesWith(
			[placed('beurre', 'dairy'), placed('poulet', 'meat')],
			[
				{ name: 'Saumon', category: 'fish', state: 'fresh' },
				{ name: 'Merguez', category: 'meat', state: 'fresh' },
				{ name: 'Œufs', category: 'dairy', state: 'fresh' },
			],
		);

		assert.deepEqual(
			places.map(({ name }) => name),
			['beurre', 'œufs', 'poulet', 'merguez', 'saumon'],
		);
	});

	test('places a new product by the category the others have now', ({ assert }) => {
		const { places } = placesWith(
			[placed('saumon', 'meat')],
			[
				{ name: 'Saumon', category: 'fish', state: 'fresh' },
				{ name: 'Merguez', category: 'meat', state: 'fresh' },
			],
		);

		assert.deepEqual(places, [placed('merguez', 'meat'), placed('saumon', 'fish')]);
	});

	test('takes the place of a close name, unless another product bears it', ({ assert }) => {
		const pasta = { name: 'Pâtes', category: 'starches', state: 'dry' } as const;
		const spread = { name: 'Pâté', category: 'canned', state: 'dry' } as const;
		const remembered = [{ ...placed('pates', 'starches'), usualAisle: 'grocery', aisle: 'other' } as const];

		const alone = placesWith(remembered, [pasta]);
		const { places, placeOf } = placesWith(alone.places, [spread, pasta]);

		assert.deepEqual(alone.places, [{ ...remembered[0], name: 'pâtes' }]);
		assert.equal(placeOf.get(pasta)?.aisle, 'other');
		assert.equal(placeOf.get(spread)?.aisle, 'grocery');
		assert.lengthOf(places, 2);
	});

	test('forgets where a product was moved once its category sends it elsewhere', ({ assert }) => {
		const tofu = { name: 'Tofu', category: 'dairy', state: 'fresh' } as const;
		const remembered = [{ ...placed('tofu', 'dairy'), aisle: 'produce' } as const];

		const same = placesWith(remembered, [tofu]);
		const canned = { ...tofu, category: 'canned', state: 'dry' } as const;
		const changed = placesWith<typeof tofu | typeof canned>(remembered, [canned]);

		assert.equal(same.placeOf.get(tofu)?.aisle, 'produce');
		assert.equal(changed.placeOf.get(canned)?.aisle, 'grocery');
	});

	test('gives the place of a product to its new name, and leaves it to a namesake', ({ assert }) => {
		const onions = { name: 'Oignons', category: 'vegetables', state: 'fresh' } as const;
		const moved = { ...placed('oignons', 'vegetables'), usualAisle: 'produce' } as const;
		const leeks = { ...moved, name: 'poireaux', aisle: 'produce' } as const;
		const places = [placed('beurre', 'dairy'), moved, leeks];

		assert.deepEqual(placesAfterRename(places, onions, { ...onions, name: 'Oignons rouges' }), [
			places[0],
			{ ...moved, name: 'oignons rouges' },
			moved,
			leeks,
		]);
		assert.deepEqual(placesAfterRename(places, onions, { ...onions, name: 'Poireau' }), [
			places[0],
			{ ...moved, name: 'poireau' },
			moved,
		]);
		assert.deepEqual(placesAfterRename(places, onions, { ...onions, name: 'OIGNONS' }), places);
		assert.isNull(placesAfterRename(places, onions, { ...onions, name: 'Confit', category: 'canned', state: 'dry' }));
		assert.isNull(placesAfterRename([], onions, { ...onions, name: 'Oignons rouges' }));
	});

	test('reads what to buy in the amounts of a recipe', ({ assert }) => {
		assert.containsSubset(recipeAmount(20, 'cL'), { quantity: 200, unit: 'mL' });
		assert.containsSubset(recipeAmount(1.5, null), { quantity: 1.5, unit: 'piece', container: null });
		assert.containsSubset(recipeAmount(1, 'Boîte'), { quantity: 1, unit: 'piece', container: 'box' });
		assert.isNull(recipeAmount(2, 'c. à s.'));
		assert.isNull(recipeAmount(null, null));
	});
});
