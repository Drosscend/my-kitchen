import { Entity } from '#core/domain/entity';
import { err, ok, type Result } from '#core/result';
import { productKey } from '#core/text';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { RecipeIdentifier } from '#recipes/domain/recipe_identifier';
import type { recipeSchema } from '#recipes/domain/recipe_schema';
import type { Infer } from '@vinejs/vine/types';

/**
 * `ref` is the key a step uses to mention the ingredient in its text ("{flour}"), and the key a timer is tracked under
 * for a step.
 */
export interface RecipeIngredientProperties {
	ref: string;
	name: string;
	amount: number | null;
	unit: string | null;
	/**
	 * The product of the pantry it stands for, null until a member confirms one.
	 */
	ingredientId: string | null;
}

export interface RecipeLink {
	ref: string;
	ingredientId: string | null;
}

export interface RecipeStepProperties {
	ref: string;
	title: string | null;
	content: string;
	timerSeconds: number | null;
}

interface RecipeContent {
	title: string;
	description: string | null;
	baseServings: number;
	notes: string | null;
	ingredients: RecipeIngredientProperties[];
	steps: RecipeStepProperties[];
}

interface RecipeProperties extends RecipeContent {
	id: RecipeIdentifier;
	householdId: HouseholdIdentifier;
	createdAt: Date;
	updatedAt: Date;
}

export interface InvalidRecipeError {
	type: 'invalid_recipe';
	reason: 'no_content' | 'duplicate_ref';
}

/**
 * Somebody edited the recipe since the screen was read.
 */
export interface IngredientsChangedError {
	type: 'ingredients_changed';
}

export interface RecipeNotFoundError {
	type: 'recipe_not_found';
}

const DEFAULT_SERVINGS = 4;

function hasDuplicates(values: string[]) {
	return new Set(values).size !== values.length;
}

export function createRecipeContent(input: Infer<typeof recipeSchema>): Result<RecipeContent, InvalidRecipeError> {
	if (input.ingredients.length === 0 && input.steps.length === 0) {
		return err({ type: 'invalid_recipe', reason: 'no_content' });
	}

	if (hasDuplicates(input.ingredients.map(({ ref }) => ref)) || hasDuplicates(input.steps.map(({ ref }) => ref))) {
		return err({ type: 'invalid_recipe', reason: 'duplicate_ref' });
	}

	return ok({
		title: input.title,
		description: input.description || null,
		baseServings: input.baseServings ?? DEFAULT_SERVINGS,
		notes: input.notes || null,
		ingredients: input.ingredients.map(({ ref, name, amount, unit }) => ({
			ref,
			name,
			amount: amount ?? null,
			unit: unit || null,
			ingredientId: null,
		})),
		steps: input.steps.map(({ ref, title, content, timerSeconds }) => ({
			ref,
			title: title || null,
			content,
			timerSeconds: timerSeconds ?? null,
		})),
	});
}

export class Recipe extends Entity<RecipeProperties> {
	get id() {
		return this.getIdentifier().toString();
	}

	get householdId() {
		return this.props.householdId;
	}

	get title() {
		return this.props.title;
	}

	get description() {
		return this.props.description;
	}

	get baseServings() {
		return this.props.baseServings;
	}

	get notes() {
		return this.props.notes;
	}

	get ingredients() {
		return this.props.ingredients;
	}

	get steps() {
		return this.props.steps;
	}

	get createdAt() {
		return this.props.createdAt;
	}

	get updatedAt() {
		return this.props.updatedAt;
	}

	static create(properties: RecipeProperties) {
		return new Recipe(properties);
	}

	/**
	 * An ingredient keeps its product as long as it keeps its ref and its name.
	 */
	withContent(content: RecipeContent, at: Date) {
		const links = new Map(
			this.props.ingredients.map(({ ref, name, ingredientId }) => [`${ref} ${productKey(name)}`, ingredientId]),
		);

		const ingredients = content.ingredients.map((ingredient) => ({
			...ingredient,
			ingredientId: links.get(`${ingredient.ref} ${productKey(ingredient.name)}`) ?? null,
		}));

		return new Recipe({ ...this.props, ...content, ingredients, updatedAt: at });
	}

	/**
	 * Linking a product is no change of the recipe: it keeps its date.
	 */
	withLinks(links: RecipeLink[]): Result<Recipe, IngredientsChangedError> {
		const products = new Map(links.map(({ ref, ingredientId }) => [ref, ingredientId]));

		if (links.some(({ ref }) => !this.props.ingredients.some((ingredient) => ingredient.ref === ref))) {
			return err({ type: 'ingredients_changed' });
		}

		return ok(
			new Recipe({
				...this.props,
				ingredients: this.props.ingredients.map((ingredient) => {
					const ingredientId = products.get(ingredient.ref);

					return ingredientId === undefined ? ingredient : { ...ingredient, ingredientId };
				}),
			}),
		);
	}
}
