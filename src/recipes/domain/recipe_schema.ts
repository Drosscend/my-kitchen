import vine from '@vinejs/vine';
import type { InferInput } from '@vinejs/vine/types';

const DAYS_OF_LONGEST_TIMER = 365;

export const recipeIngredientSchema = vine.object({
	ref: vine.string().trim().minLength(1).maxLength(100),
	name: vine.string().trim().minLength(1).maxLength(200),
	amount: vine.number().min(0).optional(),
	unit: vine.string().trim().maxLength(50).optional(),
});

export const recipeStepSchema = vine.object({
	ref: vine.string().trim().minLength(1).maxLength(100),
	title: vine.string().trim().maxLength(200).optional(),
	content: vine.string().trim().minLength(1).maxLength(20_000),
	timerSeconds: vine
		.number()
		.withoutDecimals()
		.min(1)
		.max(DAYS_OF_LONGEST_TIMER * 86_400)
		.optional(),
});

/**
 * The one rule for what a recipe may hold, whether a page or an assistant
 * writes it: what one of them saves, the other can save again.
 */
export const recipeSchema = vine.object({
	title: vine.string().trim().minLength(1).maxLength(200),
	description: vine.string().trim().maxLength(20_000).optional(),
	baseServings: vine.number().withoutDecimals().min(1).max(1000).optional(),
	notes: vine.string().trim().maxLength(20_000).optional(),
	ingredients: vine.array(recipeIngredientSchema),
	steps: vine.array(recipeStepSchema),
});

export type RecipeInput = InferInput<typeof recipeSchema>;
