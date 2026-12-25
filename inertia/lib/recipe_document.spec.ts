import '@japa/assert';
import { test } from '@japa/runner';
import { parseIngredient } from './recipe_document.js';

test.group('Ingredient line', () => {
	test('reads "{line}"')
		.with([
			{ line: '200 g farine', amount: 200, unit: 'g', name: 'Farine' },
			{ line: '200g de farine', amount: 200, unit: 'g', name: 'Farine' },
			{ line: '1,5 l d’eau', amount: 1.5, unit: 'L', name: 'Eau' },
			{ line: '2.5 kg de pommes de terre', amount: 2.5, unit: 'kg', name: 'Pommes de terre' },
			{ line: '1/2 citron', amount: 0.5, unit: null, name: 'Citron' },
			{ line: '1 1/2 kg de farine', amount: 1.5, unit: 'kg', name: 'Farine' },
			{ line: "2 gousses d'ail", amount: 2, unit: 'gousses', name: 'Ail' },
			{ line: "3 c. à s. d'huile d'olive", amount: 3, unit: 'c. à s.', name: "Huile d'olive" },
			{ line: '1 cc de sel', amount: 1, unit: 'c. à c.', name: 'Sel' },
			{ line: '3 œufs', amount: 3, unit: null, name: 'Œufs' },
			{ line: '  sel ', amount: null, unit: null, name: 'Sel' },
		])
		.run(({ assert }, { line, amount, unit, name }) => {
			assert.containsSubset(parseIngredient(line, [], 'fr'), { amount, unit, name });
		});

	test('reads "{line}" in {locale}')
		.with([
			{ locale: 'en', line: '2 cloves of garlic', amount: 2, unit: 'cloves', name: 'Garlic' },
			{ locale: 'de', line: '3 EL Olivenöl', amount: 3, unit: 'EL', name: 'Olivenöl' },
			{ locale: 'es', line: '200 g de harina', amount: 200, unit: 'g', name: 'Harina' },
			{ locale: 'pt-BR', line: '2 dentes de alho', amount: 2, unit: 'dentes', name: 'Alho' },
			{ locale: 'it', line: '1 cucchiaio d’olio', amount: 1, unit: 'cucchiaio', name: 'Olio' },
			{ locale: 'pl', line: '2 ząbki czosnku', amount: 2, unit: 'ząbki', name: 'Czosnku' },
			{ locale: 'nl', line: '1,5 kg aardappelen', amount: 1.5, unit: 'kg', name: 'Aardappelen' },
		] as const)
		.run(({ assert }, { locale, line, amount, unit, name }) => {
			assert.containsSubset(parseIngredient(line, [], locale), { amount, unit, name });
		});

	test('reads nothing from a line without a name', ({ assert }) => {
		assert.isNull(parseIngredient('  ', [], 'fr'));
		assert.isNull(parseIngredient('200', [], 'fr'));
		assert.isNull(parseIngredient('200 g', [], 'fr'));
		assert.isNull(parseIngredient('200 g de', [], 'fr'));
		assert.isNull(parseIngredient('2 gousses', [], 'fr'));
		assert.isNull(parseIngredient('3 c. à s.', [], 'fr'));
	});

	test('gives each ingredient a ref of its own', ({ assert }) => {
		assert.equal(parseIngredient('3 œufs frais', [], 'fr')?.ref, 'oeufs-frais');
		assert.equal(parseIngredient('sel', ['sel', 'sel-2'], 'fr')?.ref, 'sel-3');
	});
});
