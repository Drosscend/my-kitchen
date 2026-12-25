import { test } from '@japa/runner';
import { convertQuantity, defaultExpiryKind, defaultState, isPerishable } from '#inventory/domain/catalog';

test.group('Inventory catalog', () => {
	test('freezing suspends perishability', ({ assert }) => {
		assert.isTrue(isPerishable('fresh', 'fish'));
		assert.isFalse(isPerishable('frozen', 'fish'));
		assert.isFalse(isPerishable('fresh', 'spices'));
	});

	test('keeps dry products out of the perishables', ({ assert }) => {
		assert.isFalse(isPerishable('dry', 'fish'));
		assert.isFalse(isPerishable('dry', 'vegetables'));
	});

	test('treats bread and cooked meals as perishables, unlike cans', ({ assert }) => {
		assert.isTrue(isPerishable(defaultState('bakery'), 'bakery'));
		assert.isTrue(isPerishable(defaultState('meals'), 'meals'));
		assert.isFalse(isPerishable(defaultState('canned'), 'canned'));
	});

	test('dates dry products with a best before date', ({ assert }) => {
		assert.equal(defaultExpiryKind('fish', 'fresh'), 'use_by');
		assert.equal(defaultExpiryKind('fish', 'dry'), 'best_before');
		assert.equal(defaultExpiryKind('spices', 'fresh'), 'best_before');
	});

	test('converts between units of the same measure only', ({ assert }) => {
		assert.equal(convertQuantity(1.5, 'kg', 'g'), 1500);
		assert.equal(convertQuantity(250, 'mL', 'L'), 0.25);
		assert.equal(convertQuantity(3, 'piece', 'unit'), 3);
		assert.isNull(convertQuantity(3, 'piece', 'g'));
		assert.isNull(convertQuantity(1, 'packet', 'box'));
	});
});
