import { test } from '@japa/runner';
import { groupLines } from './line_groups.js';

const BOX = { quantity: 250, unit: 'g', container: 'box', size: 250 } as const;
const PIECE = { quantity: 1, unit: 'piece', container: null, size: null } as const;

test.group('Line groups', () => {
	test('adds up the lines of one product, whatever their prices and their place', ({ assert }) => {
		const lines = [
			{ name: 'Cappuccino', amount: BOX, price: 175 },
			{ name: 'Brioche', amount: PIECE, price: 716 },
			{ name: 'Cappuccinos', amount: BOX, price: 199 },
		];

		const groups = groupLines(lines, () => '');

		assert.deepEqual(groups, [
			{ lines: [lines[0], lines[2]], amount: { ...BOX, quantity: 500 }, price: 374 },
			{ lines: [lines[1]], amount: PIECE, price: 716 },
		]);
	});

	test('keeps apart what does not add up, or is of another kind', ({ assert }) => {
		const peas = { name: 'Petits pois', amount: BOX, price: 100, state: 'dry' };
		const lines = [peas, { ...peas, amount: PIECE }, { ...peas, amount: null }, { ...peas, state: 'frozen' }];

		assert.lengthOf(
			groupLines(lines, ({ state }) => state),
			4,
		);
	});

	test('has no price when one of its lines has none', ({ assert }) => {
		const line = { name: 'Cappuccino', amount: BOX, price: 175 };

		assert.isNull(groupLines([line, { ...line, price: null }], () => '')[0].price);
	});
});
