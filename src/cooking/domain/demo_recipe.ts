import type { RecipeView } from '#recipes/queries/recipe_query';
import type { I18n } from '@adonisjs/i18n';

const INGREDIENTS = [
	{ ref: 'aubergine', amount: 350, unit: 'g' },
	{ ref: 'courgettes', amount: 300, unit: 'g' },
	{ ref: 'peppers', amount: 300, unit: 'g' },
	{ ref: 'tomatoes', amount: 500, unit: 'g' },
	{ ref: 'onion', amount: 150, unit: 'g' },
	{ ref: 'garlic', amount: 3, unit: null },
	{ ref: 'oil', amount: 5, unit: null },
	{ ref: 'herbs', amount: 1, unit: null },
	{ ref: 'basil', amount: 6, unit: null },
];

const STEPS = [
	{ ref: 'oven', timerSeconds: null },
	{ ref: 'aubergine', timerSeconds: 900 },
	{ ref: 'vegetables', timerSeconds: null },
	{ ref: 'tomatoes', timerSeconds: null },
	{ ref: 'aromatics', timerSeconds: null },
	{ ref: 'fry', timerSeconds: 300 },
	{ ref: 'dish', timerSeconds: null },
	{ ref: 'bake', timerSeconds: 2700 },
	{ ref: 'rest', timerSeconds: 600 },
	{ ref: 'serve', timerSeconds: null },
];

/**
 * A step mentions an ingredient as "{ref}": the message gives the mention back untouched.
 */
const MENTIONS = Object.fromEntries(INGREDIENTS.map(({ ref }) => [ref, `{${ref}}`]));

export function demoRecipe(i18n: I18n): RecipeView {
	const text = (identifier: string) => i18n.t(`demo_recipe.${identifier}`, MENTIONS);

	return {
		id: 'demo',
		title: text('title'),
		description: text('description'),
		baseServings: 4,
		notes: null,
		ingredients: INGREDIENTS.map(({ ref, amount, unit }) => ({
			ref,
			name: text(`ingredients.${ref}`),
			amount,
			unit: unit ?? text(`units.${ref}`),
			ingredientId: null,
		})),
		steps: STEPS.map(({ ref, timerSeconds }) => ({
			ref,
			title: text(`steps.${ref}.title`),
			content: text(`steps.${ref}.content`),
			timerSeconds,
		})),
	};
}
