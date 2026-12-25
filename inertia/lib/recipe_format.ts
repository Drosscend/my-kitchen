import { DateTime } from 'luxon';
import { formatAmount } from '#core/text';
import { type Recipe, type RecipeIngredient, type RecipeStep } from '~/lib/recipe_types';
import { type Translate } from '~/lib/translate';

export function formatDuration(seconds: number) {
	if (seconds < 60) {
		return `${seconds}s`;
	}

	const minutes = Math.floor(seconds / 60);
	const rest = seconds % 60;

	return rest > 0 ? `${minutes}min ${rest}s` : `${minutes}min`;
}

export function formatTimer(seconds: number) {
	const minutes = Math.floor(seconds / 60);
	const rest = seconds % 60;

	return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}

export function formatIngredient(ingredient: RecipeIngredient, locale: string) {
	const amount = ingredient.amount === null ? '' : formatAmount(ingredient.amount, locale);

	return [amount, ingredient.unit ?? '', ingredient.name].filter(Boolean).join(' ');
}

export function ingredientsByRef(ingredients: RecipeIngredient[]) {
	return new Map(ingredients.map((ingredient) => [ingredient.ref, ingredient]));
}

type StepPart =
	| { kind: 'text'; text: string }
	| { kind: 'timer'; seconds: number }
	| { kind: 'ingredient'; ingredient: RecipeIngredient };

export function withoutTimerMention(content: string) {
	return content.replaceAll(/\s*\{timer\}/g, '');
}

/**
 * Steps mention ingredients as "{ref}" and their own timer as "{timer}".
 */
export function splitStep(
	step: RecipeStep,
	ingredients: Map<string, RecipeIngredient>,
	options: { appendTimer: boolean },
): StepPart[] {
	const timerSeconds = step.timerSeconds || null;

	const content = timerSeconds ? step.content : withoutTimerMention(step.content);
	const text = options.appendTimer && timerSeconds && !content.includes('{timer}') ? `${content} {timer}` : content;

	return text
		.split(/\{([^}]+)\}/)
		.map((part, index): StepPart => {
			if (index % 2 === 0) {
				return { kind: 'text', text: part };
			}

			if (part === 'timer' && timerSeconds) {
				return { kind: 'timer', seconds: timerSeconds };
			}

			const ingredient = ingredients.get(part);

			return ingredient ? { kind: 'ingredient', ingredient } : { kind: 'text', text: `{${part}}` };
		})
		.filter((part) => part.kind !== 'text' || part.text);
}

export function splitBold(line: string) {
	return line
		.split(/\*\*(.+?)\*\*/)
		.map((text, index) => ({ text, bold: index % 2 === 1 }))
		.filter(({ text }) => text);
}

export function resolveStep(step: RecipeStep, ingredients: Map<string, RecipeIngredient>, locale: string) {
	return splitStep(step, ingredients, { appendTimer: false })
		.map((part) => {
			switch (part.kind) {
				case 'text':
					return part.text;
				case 'timer':
					return formatDuration(part.seconds);
				case 'ingredient':
					return formatIngredient(part.ingredient, locale);
			}
		})
		.join('');
}

export function formatRecipeText(recipe: Recipe, t: Translate, locale: string) {
	const ingredients = ingredientsByRef(recipe.ingredients);
	const lines = [recipe.title];

	if (recipe.description) {
		lines.push(recipe.description);
	}

	if (recipe.ingredients.length > 0) {
		lines.push('', t('recipes.text.ingredients'));
		lines.push(...recipe.ingredients.map((ingredient) => `• ${formatIngredient(ingredient, locale)}`));
	}

	if (recipe.steps.length > 0) {
		lines.push('', t('recipes.text.steps'));
		lines.push(
			...recipe.steps.map((step, index) => {
				const content = resolveStep(step, ingredients, locale);

				return `${index + 1}. ${step.title ? t('recipes.text.titled_step', { title: step.title, content }) : content}`;
			}),
		);
	}

	if (recipe.notes) {
		lines.push('', t('recipes.text.notes'), recipe.notes);
	}

	return lines.join('\n').trim();
}

function distanceUnit(days: number) {
	if (days < 7) {
		return 'days';
	}

	if (days < 31) {
		return 'weeks';
	}

	return days < 366 ? 'months' : 'years';
}

export function formatSince(date: string, locale: string, now: DateTime = DateTime.now()) {
	const since = DateTime.fromISO(date);
	const { days } = now.startOf('day').diff(since.startOf('day'), 'days');

	return since.toRelativeCalendar({ base: now, locale, unit: distanceUnit(days) });
}
