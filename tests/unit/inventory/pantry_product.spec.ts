import { test } from '@japa/runner';
import { productKey } from '#core/text';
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
});
