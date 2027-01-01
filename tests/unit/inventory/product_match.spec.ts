import { test } from '@japa/runner';
import { NO_PACK, quantityInUnit } from '#inventory/domain/ingredient';
import { isTapWater, productMatcher } from '#inventory/domain/product_match';
import type { PantryProduct } from '#inventory/domain/pantry_product';

function product(name: string, quantity = 1): PantryProduct {
	return {
		id: name,
		name,
		unit: 'piece',
		category: 'other',
		state: 'dry',
		quantity,
		lowStockThreshold: 0,
		lastPack: NO_PACK,
	};
}

test.group('Product match', () => {
	test('suggests "{suggestion}" for "{name}"')
		.with([
			{ name: 'Oignons jaunes', products: ['Oignons'], suggestion: 'Oignons' },
			{ name: 'Poivron', products: ['Poivrons en lanières'], suggestion: 'Poivrons en lanières' },
			{ name: 'Riz (basmati)', products: ['Riz long grain', 'Riz'], suggestion: 'Riz' },
			{ name: 'Lait de coco', products: ['Lait'], suggestion: undefined },
			{ name: 'Farine', products: ['Farine de sarrasin'], suggestion: undefined },
			{ name: 'Tomates', products: ['Sauce tomate'], suggestion: undefined },
		])
		.run(({ assert }, { name, products, suggestion }) => {
			assert.equal(productMatcher(products.map((item) => product(item))).suggested(name)?.name, suggestion);
		});

	test('takes a name for the same whatever stands between brackets', ({ assert }) => {
		const products = [product('Poivrons en lanières', 0), product('Riz long grain 10min')];

		assert.equal(productMatcher(products).named('poivrons en lanières (congelés)')?.name, 'Poivrons en lanières');
		assert.equal(productMatcher(products).named('riz long grain 10 min')?.name, 'Riz long grain 10min');
		assert.isUndefined(productMatcher(products).named('Poivrons'));
	});

	test('knows the water of the tap', ({ assert }) => {
		assert.isTrue(isTapWater('Eau (pour le riz)'));
		assert.isTrue(isTapWater('eau pour rincer les pots'));
		assert.isFalse(isTapWater('Eau de coco'));
	});

	test('prefers what is in stock to a closer name', ({ assert }) => {
		const products = [product('Oignons', 0), product('Oignons rouges')];

		assert.equal(productMatcher(products).suggested('Oignon')?.name, 'Oignons rouges');
	});

	test('counts an amount as the pantry does, when something links them', ({ assert }) => {
		const packet = { container: 'packet', size: 500, sizeUnit: 'g' } as const;
		const said = { container: null, size: null };

		assert.equal(quantityInUnit({ ...said, quantity: 300, unit: 'g' }, 'g', NO_PACK), 300);
		assert.equal(quantityInUnit({ ...said, quantity: 2, unit: 'piece', container: 'packet' }, 'g', packet), 1000);
		assert.equal(quantityInUnit({ ...said, quantity: 250, unit: 'g' }, 'piece', packet), 0.5);
		assert.isNull(quantityInUnit({ ...said, quantity: 3, unit: 'piece' }, 'g', packet));
		assert.isNull(quantityInUnit({ ...said, quantity: 300, unit: 'g' }, 'mL', NO_PACK));
	});
});
