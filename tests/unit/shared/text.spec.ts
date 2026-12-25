import { test } from '@japa/runner';
import { formatAmount } from '#core/text';

test.group('Amounts', () => {
	test('keep the value of small and precise quantities', ({ assert }) => {
		const amounts = [0.15, 0.13, 0.005, 1.15, 12.3, 0.7 - 0.4].map((amount) => formatAmount(amount, 'fr'));

		assert.deepEqual(amounts, ['0,15', '0,13', '0,005', '1,15', '12,3', '0,3']);
	});

	test('read as fractions where a cook would say so', ({ assert }) => {
		const amounts = [0.25, 0.33, 2 / 3, 1.5, 400 / 3].map((amount) => formatAmount(amount, 'fr'));

		assert.deepEqual(amounts, ['¼', '⅓', '⅔', '1½', '133⅓']);
	});

	test('lose the decimals nobody weighs', ({ assert }) => {
		const amounts = [500, 1500, 166.4, 1234.7].map((amount) => formatAmount(amount, 'fr'));

		assert.deepEqual(amounts, ['500', '1500', '166', '1235']);
	});
});
