import { test } from '@japa/runner';
import { parseMoney } from './money.js';

test.group('Money', () => {
	test('reads "{text}" as {cents} cents')
		.with([
			{ text: '29,95', cents: 2995 },
			{ text: '29.9', cents: 2990 },
			{ text: ' 1 200 ', cents: 120_000 },
			{ text: '7', cents: 700 },
			{ text: '12,345', cents: null },
			{ text: '-3', cents: null },
			{ text: '', cents: null },
		])
		.run(({ assert }, { text, cents }) => {
			assert.equal(parseMoney(text), cents);
		});
});
