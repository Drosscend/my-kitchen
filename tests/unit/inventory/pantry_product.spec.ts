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

	test('takes a product for what its name is about, not for a word it holds', ({ assert }) => {
		const names = [
			['Lasagnes maison', 'fr', 'Lasagnes'],
			['Sirop de citron', 'fr', 'Sirop'],
			['Filet de saumon au citron', 'fr', 'Saumon'],
			['Pommes dauphines', 'fr', 'Pommes dauphines'],
			['Sauce au curry', 'fr', 'Sauce'],
			['Huile essentielle de citron', 'fr', undefined],
			['Zumo de limón', 'es', undefined],
			['Wild rice', 'en', 'Rice'],
			['Chicken stock cubes', 'en', 'Stock cubes'],
			['Rice from Camargue', 'en', 'Rice'],
			['Frozen sweet potatoes', 'en', 'Sweet potatoes'],
			['Bag of rice', 'en', 'Rice'],
			['Rice with salmon', 'en', 'Rice'],
			['Frische Milch', 'de', 'Milch'],
			['Verse spinazie', 'nl', 'Spinazie'],
			['Paquet de pâtes', 'fr', 'Pâtes'],
			['Bouteille d’eau', 'fr', 'Eau plate'],
			['Pot de pâté', 'fr', 'Pâté'],
			['Filet mignon de porc', 'fr', 'Filet mignon de porc'],
			['6 œufs', 'fr', 'Œufs'],
			['Boîte de 6 œufs', 'fr', 'Œufs'],
			['500 g de farine', 'fr', 'Farine'],
			['Botte de radis', 'fr', 'Radis'],
			['Petits oignons', 'fr', 'Oignons'],
			['Chips crème & oignon', 'fr', 'Chips'],
			['Paquete de arroz', 'es', 'Arroz'],
			['Docena de huevos', 'es', 'Huevos'],
			['Duże jajka', 'pl', 'Jajka'],
			['Bottiglia d’olio extravergine d’oliva', 'it', 'Olio extravergine d’oliva'],
			['Pacote de arroz', 'pt-BR', 'Arroz'],
		] as const;

		for (const [name, locale, expected] of names) {
			assert.equal(findCommonProduct(name, locale)?.name, expected, name);
		}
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
		assert.equal(usualExpiryKind({ name: '6 œufs', category: 'dairy', state: 'fresh' }), 'best_before');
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
