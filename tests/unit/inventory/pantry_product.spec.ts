import { test } from '@japa/runner';
import {
	COMMON_PRODUCTS,
	findCommonProduct,
	isHouseholdProduct,
	usualExpiryKind,
} from '#inventory/domain/common_products';
import { findProduct } from '#inventory/domain/pantry_product';
import { productKey } from '#utils/text';

test.group('Pantry product', () => {
	test('recognizes a name whatever its case, accents and plural', ({ assert }) => {
		assert.equal(productKey('Œufs'), productKey('oeuf'));
		assert.equal(productKey('Poireaux'), productKey('poireau'));
		assert.equal(productKey("Huile d'olive"), productKey('huile d’olive'));
		assert.equal(productKey('Chou-fleur'), productKey('chou fleur'));
		assert.notEqual(productKey('Riz'), productKey('Riz basmati'));
	});

	test('tells a frozen product from a fresh one when asked', ({ assert }) => {
		const peas = [
			{ name: 'Petits pois', state: 'frozen' },
			{ name: 'Petits pois', state: 'fresh' },
		] as const;

		assert.equal(findProduct([...peas], 'petits pois')?.state, 'frozen');
		assert.equal(findProduct([...peas], 'petits pois', 'fresh')?.state, 'fresh');
		assert.isUndefined(findProduct([...peas], 'petits pois', 'dry'));
	});

	test('prefers the very spelling over a close one', ({ assert }) => {
		assert.equal(findCommonProduct('pâté')?.category, 'meat');
		assert.equal(findCommonProduct('pâtes')?.category, 'starches');
		assert.equal(findCommonProduct('beurre')?.name, 'Beurre doux');
	});

	test('dates eggs with a best before date, not the dishes that hold some', ({ assert }) => {
		assert.equal(usualExpiryKind({ name: 'Œufs bio', category: 'dairy', state: 'fresh' }), 'best_before');
		assert.equal(usualExpiryKind({ name: 'Yaourts', category: 'dairy', state: 'fresh' }), 'use_by');
		assert.equal(usualExpiryKind({ name: 'Œufs mimosa', category: 'meals', state: 'fresh' }), 'use_by');
	});

	test('lists each common product once, household ones apart', ({ assert }) => {
		for (const [index, product] of COMMON_PRODUCTS.entries()) {
			assert.isUndefined(
				COMMON_PRODUCTS.find(
					(other, position) =>
						position > index && product.state === other.state && productKey(product.name) === productKey(other.name),
				),
				product.name,
			);
		}

		assert.isTrue(isHouseholdProduct('éponge'));
		assert.isFalse(isHouseholdProduct('Tofu'));
	});
});
