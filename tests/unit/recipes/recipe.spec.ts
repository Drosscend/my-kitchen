import { test } from '@japa/runner';
import { createRecipeContent } from '#recipes/domain/recipe';

const FLOUR = { ref: 'flour', name: 'Farine', amount: 200, unit: 'g' };
const MIX = { ref: 'mix', content: 'Mélanger {flour}.' };

test.group('Recipe content', () => {
	test('needs something to cook, under refs that tell its lines apart', ({ assert }) => {
		assert.deepEqual(createRecipeContent({ title: 'Pain', ingredients: [], steps: [] }), {
			ok: false,
			error: { type: 'invalid_recipe', reason: 'no_content' },
		});

		const duplicate = { ok: false, error: { type: 'invalid_recipe', reason: 'duplicate_ref' } };
		assert.deepEqual(createRecipeContent({ title: 'Pain', ingredients: [FLOUR, FLOUR], steps: [] }), duplicate);
		assert.deepEqual(createRecipeContent({ title: 'Pain', ingredients: [], steps: [MIX, MIX] }), duplicate);
	});

	test('normalizes blanks and defaults to four servings', ({ assert }) => {
		const result = createRecipeContent({
			title: 'Pain',
			description: '',
			ingredients: [{ ...FLOUR, unit: '' }],
			steps: [{ ...MIX, title: '' }],
		});

		assert.deepEqual(result, {
			ok: true,
			value: {
				title: 'Pain',
				description: null,
				baseServings: 4,
				notes: null,
				ingredients: [{ ref: 'flour', name: 'Farine', amount: 200, unit: null, ingredientId: null }],
				steps: [{ ref: 'mix', title: null, content: 'Mélanger {flour}.', timerSeconds: null }],
			},
		});
	});
});
