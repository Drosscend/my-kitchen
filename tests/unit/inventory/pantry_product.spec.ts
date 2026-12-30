import { test } from '@japa/runner';
import { productKey } from '#core/text';
import {
	COMMON_PRODUCTS,
	findCommonProduct,
	isHouseholdProduct,
	usualExpiryKind,
} from '#inventory/domain/common_products';
import { findProduct } from '#inventory/domain/pantry_product';

test.group('Pantry product', () => {
	test('recognizes a name whatever its case, accents and plural', ({ assert }) => {
		assert.equal(productKey('Œufs'), productKey('oeuf'));
		assert.equal(productKey('Poireaux'), productKey('poireau'));
		assert.equal(productKey("Huile d'olive"), productKey('huile d’olive'));
		assert.equal(productKey('Chou-fleur'), productKey('chou fleur'));
		assert.notEqual(productKey('Riz'), productKey('Riz basmati'));
	});

	test('recognizes the letters of every language', ({ assert }) => {
		assert.equal(productKey('Śledź w oleju'), productKey('sledz w oleju'));
		assert.equal(productKey('Łosoś'), productKey('losos'));
		assert.equal(productKey('Grieß'), productKey('griess'));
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

	test('tells two names apart by their final accent, unless one is typed without any', ({ assert }) => {
		const pasta = [{ name: 'Pâtes', state: 'dry' }] as const;

		assert.isUndefined(findProduct([...pasta], 'Pâté'));
		assert.equal(findProduct([...pasta], 'pate')?.name, 'Pâtes');
		assert.equal(findProduct([{ name: 'Café', state: 'dry' }], 'cafes')?.name, 'Café');
		assert.equal(findProduct([{ name: 'Crème fraîche', state: 'fresh' }], 'crème fraiche')?.name, 'Crème fraîche');
	});

	test('prefers the very spelling over a close one', ({ assert }) => {
		assert.equal(findCommonProduct('pâté', 'fr')?.category, 'meat');
		assert.equal(findCommonProduct('pâtes', 'fr')?.category, 'starches');
		assert.equal(findCommonProduct('beurre', 'fr')?.name, 'Beurre doux');
		assert.equal(findCommonProduct('champignons', 'fr')?.name, 'Champignons de Paris');
		assert.equal(findCommonProduct('tomatoes', 'en')?.name, 'Tomatoes');
		assert.equal(findCommonProduct('zucchini', 'en')?.name, 'Courgettes');
	});

	test('keeps dried fruits with the fruits, in the dry state', ({ assert }) => {
		const driedFruits = [
			['abricots secs', 'fr'],
			['raisins secs', 'fr'],
			['raisins', 'en'],
			['Rosinen', 'de'],
			['pasas', 'es'],
			['uvetta', 'it'],
			['rozijnen', 'nl'],
			['rodzynki', 'pl'],
			['uvas-passas', 'pt-BR'],
		] as const;

		for (const [name, locale] of driedFruits) {
			assert.containsSubset(findCommonProduct(name, locale), { category: 'fruits', state: 'dry' }, name);
		}

		assert.equal(findCommonProduct('raisin', 'fr')?.state, 'fresh');
	});

	test('dates eggs with a best before date, not the dishes that hold some', ({ assert }) => {
		assert.equal(usualExpiryKind({ name: 'Œufs bio', category: 'dairy', state: 'fresh' }), 'best_before');
		assert.equal(usualExpiryKind({ name: 'Yaourts', category: 'dairy', state: 'fresh' }), 'use_by');
		assert.equal(usualExpiryKind({ name: 'Œufs mimosa', category: 'meals', state: 'fresh' }), 'use_by');
	});

	test('recognizes the products of a large pantry without holding the server', ({ assert }) => {
		const names = COMMON_PRODUCTS.fr.slice(0, 250).map(({ name }) => `${name} maison`);
		const start = performance.now();

		for (const name of names) {
			usualExpiryKind({ name, category: 'dairy', state: 'fresh' });
		}

		assert.isBelow(performance.now() - start, 500);
	});

	test('lists each common product once, household ones apart', ({ assert }) => {
		for (const products of Object.values(COMMON_PRODUCTS)) {
			for (const [index, product] of products.entries()) {
				assert.isUndefined(
					products.find(
						(other, position) =>
							position > index && product.state === other.state && productKey(product.name) === productKey(other.name),
					),
					product.name,
				);
				assert.equal(isHouseholdProduct(product.name), product.category === 'other', product.name);
			}
		}

		assert.isTrue(isHouseholdProduct('éponge'));
		assert.isFalse(isHouseholdProduct('Tofu'));
	});
});
