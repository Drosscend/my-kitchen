import { test } from '@japa/runner';
import { locales } from '#core/domain/locale';
import { productKey } from '#core/text';
import { usualExpiryKind } from '#inventory/domain/expiry';
import { fileProduct } from '#inventory/domain/pantry_product';
import { commonProducts, recognizeProduct } from '#inventory/domain/product_dictionary';
import type { Locale } from '#core/domain/locale';

test.group('Product dictionary', () => {
	test('knows "{name}" ({locale}) as {category}, {state}')
		.with([
			{ name: 'pâté', locale: 'fr', category: 'meat', state: 'fresh' },
			{ name: 'PATES', locale: 'fr', category: 'starches', state: 'dry' },
			{ name: 'raisin', locale: 'fr', category: 'fruits', state: 'fresh' },
			{ name: 'raisins secs', locale: 'fr', category: 'fruits', state: 'dry' },
			{ name: 'raisins', locale: 'en', category: 'fruits', state: 'dry' },
			{ name: 'Rosinen', locale: 'de', category: 'fruits', state: 'dry' },
			{ name: 'uvetta', locale: 'it', category: 'fruits', state: 'dry' },
			{ name: 'rodzynki', locale: 'pl', category: 'fruits', state: 'dry' },
			{ name: 'uvas-passas', locale: 'pt-BR', category: 'fruits', state: 'dry' },
			{ name: 'farine', locale: 'fr', category: 'bakery', state: 'dry' },
			{ name: 'lait de coco', locale: 'fr', category: 'dairy', state: 'dry' },
			{ name: 'pêches au sirop', locale: 'fr', category: 'sweets', state: 'dry' },
			{ name: 'sel', locale: 'fr', category: 'condiments', state: 'dry' },
			{ name: 'pommes dauphines', locale: 'fr', category: 'starches', state: 'frozen' },
			{ name: '6 œufs', locale: 'fr', category: 'dairy', state: 'fresh' },
			{ name: 'Boîte de 6 œufs', locale: 'fr', category: 'dairy', state: 'fresh' },
			{ name: '500 g de farine', locale: 'fr', category: 'bakery', state: 'dry' },
			{ name: 'Botte de radis', locale: 'fr', category: 'vegetables', state: 'fresh' },
			{ name: 'Paquet de pâtes (500 g)', locale: 'fr', category: 'starches', state: 'dry' },
			{ name: 'Filet mignon de porc', locale: 'fr', category: 'meat', state: 'fresh' },
			{ name: 'Docena de huevos', locale: 'es', category: 'dairy', state: 'fresh' },
			{ name: 'Bag of rice', locale: 'en', category: 'starches', state: 'dry' },
			{ name: 'Boîte de Doliprane', locale: 'fr', category: 'household', state: 'dry' },
			{ name: 'Vernis à ongles', locale: 'fr', category: 'household', state: 'dry' },
			{ name: 'Lentilles de contact', locale: 'fr', category: 'household', state: 'dry' },
			{ name: 'Mouchoirs en boîte', locale: 'fr', category: 'household', state: 'dry' },
			{ name: 'Sapin de Noël', locale: 'fr', category: 'household', state: 'dry' },
			{ name: 'Coca-Cola', locale: 'pl', category: 'drinks', state: 'dry' },
			{ name: 'NUTELLA', locale: 'pt-BR', category: 'sweets', state: 'dry' },
			{ name: 'Escargots', locale: 'fr', category: 'fish', state: 'fresh' },
			{ name: 'Cigarettes russes', locale: 'fr', category: 'sweets', state: 'dry' },
			{ name: 'Bicarbonate', locale: 'fr', category: 'bakery', state: 'dry' },
			{ name: 'Purée Mousline', locale: 'fr', category: 'starches', state: 'dry' },
			{ name: 'Mousline', locale: 'fr', category: 'starches', state: 'dry' },
			{ name: 'Tahin', locale: 'de', category: 'condiments', state: 'dry' },
			{ name: 'Nesquik', locale: 'es', category: 'drinks', state: 'dry' },
			{ name: 'Ossobuco', locale: 'it', category: 'meat', state: 'fresh' },
			{ name: 'Cipolline sott’aceto', locale: 'it', category: 'condiments', state: 'dry' },
			{ name: 'Frikandellen', locale: 'nl', category: 'meals', state: 'frozen' },
			{ name: 'Fasola w puszce', locale: 'pl', category: 'canned', state: 'dry' },
			{ name: 'Grão-de-bico', locale: 'pt-BR', category: 'canned', state: 'dry' },
		] as const)
		.run(({ assert }, { name, locale, category, state }) => {
			assert.containsSubset(recognizeProduct(name, locale), { category, state, isGuess: false });
		});

	test('guesses that "{name}" ({locale}) is {category}')
		.with([
			{ name: 'Gros œufs du marché', locale: 'fr', category: 'dairy' },
			{ name: 'Petits oignons', locale: 'fr', category: 'vegetables' },
			{ name: 'Lasagnes de Mamie', locale: 'fr', category: 'meals' },
			{ name: 'Sirop de citron bio', locale: 'fr', category: 'drinks' },
			{ name: 'Filet de saumon au citron', locale: 'fr', category: 'fish' },
			{ name: 'Gâteau au citron de Mamie', locale: 'fr', category: 'sweets' },
			{ name: 'Gratin de blettes', locale: 'fr', category: 'meals' },
			{ name: 'Chips crème & oignon', locale: 'fr', category: 'snacks' },
			{ name: 'Leftover chicken curry', locale: 'en', category: 'meals' },
			{ name: 'Frische Vollmilch', locale: 'de', category: 'dairy' },
			{ name: 'Duże jajka', locale: 'pl', category: 'dairy' },
		] as const)
		.run(({ assert }, { name, locale, category }) => {
			assert.containsSubset(recognizeProduct(name, locale), { category, isGuess: true });
		});

	test('says nothing of a name that looks like no other', ({ assert }) => {
		assert.isNull(recognizeProduct('Bidule', 'fr'));
		assert.isNull(recognizeProduct('Zzz', 'fr'));
	});

	test('gives the amount people usually buy', ({ assert }) => {
		assert.containsSubset(recognizeProduct('beurre', 'fr')?.amount, { quantity: 250, unit: 'g' });
		assert.containsSubset(recognizeProduct('500 g de farine', 'fr')?.amount, { quantity: 1000, unit: 'g' });
		assert.containsSubset(recognizeProduct('Gratin de courgettes', 'fr')?.amount, { quantity: 1, unit: 'piece' });
		assert.containsSubset(recognizeProduct('papier toilette', 'fr')?.amount, { unit: 'piece', container: 'roll' });
	});

	test('sells "{name}" ({locale}) by the {container}')
		.with([
			{ name: 'Vinaigre blanc', locale: 'fr', container: 'bottle', quantity: 1000, unit: 'mL' },
			{ name: 'Lait de soja', locale: 'fr', container: 'carton', quantity: 1000, unit: 'mL' },
			{ name: 'Confiture', locale: 'fr', container: 'jar', quantity: 350, unit: 'g' },
			{ name: 'Nudeln', locale: 'de', container: 'packet', quantity: 500, unit: 'g' },
			{ name: 'Acqua naturale', locale: 'it', container: 'bottle', quantity: 1500, unit: 'mL' },
			{ name: 'Leite condensado', locale: 'pt-BR', container: 'box', quantity: 395, unit: 'g' },
		] as const)
		.run(({ assert }, { name, locale, container, quantity, unit }) => {
			assert.deepEqual(recognizeProduct(name, locale)?.amount, { quantity, unit, container, size: quantity });
		});

	test('sells every drink in something', ({ assert }) => {
		for (const locale of locales) {
			const loose = commonProducts(locale).filter(
				({ category, unit, container }) => category === 'drinks' && unit !== 'piece' && container === null,
			);

			assert.deepEqual(loose, [], locale);
		}
	});

	test('files a name where the household does, before the dictionary', ({ assert }) => {
		const products = [
			{ name: 'farine', category: 'starches' },
			{ name: 'Zorglub', category: 'starches' },
			{ name: 'Lait', category: 'drinks' },
			{ name: 'Yaourt', category: 'other' },
		] as const;

		const file = (name: string) => fileProduct(name, 'fr', [...products]);

		assert.containsSubset(file('Farine'), { category: 'starches', state: 'dry', isGuess: false });
		assert.containsSubset(file('Zorglub géant'), { category: 'starches', isGuess: true });
		assert.containsSubset(file('Lait de coco'), { category: 'dairy' });
		assert.containsSubset(file('Yaourt'), { category: 'dairy' });
		assert.isNull(file('Zzz'));
	});

	test('tells the household products apart, in the language of any member', ({ assert }) => {
		const categoryOf = (name: string, locale: Locale) => recognizeProduct(name, locale)?.category;

		assert.equal(categoryOf('éponge', 'fr'), 'household');
		assert.equal(categoryOf('Éponges', 'en'), 'household');
		assert.equal(categoryOf('Persil', 'fr'), 'condiments');
		assert.equal(categoryOf('Persil', 'de'), 'household');
		assert.equal(categoryOf('Rouleau de papier toilette', 'fr'), 'household');
		assert.notEqual(categoryOf('Tofu', 'fr'), 'household');
		assert.isUndefined(categoryOf('Bidule', 'fr'));
	});

	test('dates eggs with a best before date, not the dishes that hold some', ({ assert }) => {
		assert.equal(usualExpiryKind({ name: 'Œufs bio', category: 'dairy', state: 'fresh' }), 'best_before');
		assert.equal(usualExpiryKind({ name: '6 Eier', category: 'dairy', state: 'fresh' }), 'best_before');
		assert.equal(usualExpiryKind({ name: 'Yaourts', category: 'dairy', state: 'fresh' }), 'use_by');
		assert.equal(usualExpiryKind({ name: 'Œufs mimosa', category: 'meals', state: 'fresh' }), 'use_by');
	});

	test('lists each suggested product once', ({ assert }) => {
		for (const locale of locales) {
			const names = commonProducts(locale).map(({ name, state }) => `${state} ${productKey(name)}`);
			const twins = names.filter((name, index) => names.indexOf(name) !== index);

			assert.deepEqual(twins, [], locale);
		}
	});
});
