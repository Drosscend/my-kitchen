import { inject } from '@adonisjs/core';
import { jsonArrayFrom } from 'kysely/helpers/postgres';
import { productMatcher, type ProductMatcher } from '#inventory/domain/product_match';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { matchPantry } from '#recipes/domain/recipe_pantry';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { RecipeIngredientProperties } from '#recipes/domain/recipe';

/**
 * `timerSeconds` adds up the step timers: cooking and resting, not the preparation.
 */
export interface RecipeSummary {
	id: string;
	title: string;
	description: string | null;
	baseServings: number;
	ingredientNames: string[];
	/**
	 * How many products to buy before cooking it.
	 */
	missingCount: number;
	stepCount: number;
	timerSeconds: number;
	createdAt: Date;
	updatedAt: Date;
}

function missingProducts(ingredients: RecipeIngredientProperties[], matcher: ProductMatcher) {
	const missing = matchPantry(ingredients, matcher).filter(({ isMissing }) => isMissing);

	return new Set(missing.map(({ product, ingredient }) => product?.id ?? ingredient.name)).size;
}

@inject()
export class RecipeLibraryQuery {
	constructor(
		private readonly pantryProducts: PantryProductsQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier): Promise<RecipeSummary[] | null> {
		const products = await this.pantryProducts.execute(actor, householdId);

		if (!products) {
			return null;
		}

		const records = await this.transactions
			.currentDatabase()
			.selectFrom('recipes')
			.select((eb) => [
				'recipes.id',
				'recipes.title',
				'recipes.description',
				'recipes.base_servings',
				'recipes.created_at',
				'recipes.updated_at',
				jsonArrayFrom(
					eb
						.selectFrom('recipe_ingredients')
						.select(['ref', 'name', 'amount', 'unit', 'ingredient_id as ingredientId'])
						.whereRef('recipe_ingredients.recipe_id', '=', 'recipes.id')
						.orderBy('position'),
				).as('ingredients'),
				eb
					.selectFrom('recipe_steps')
					.select((inner) => inner.fn.countAll<string>().as('count'))
					.whereRef('recipe_steps.recipe_id', '=', 'recipes.id')
					.as('step_count'),
				eb
					.selectFrom('recipe_steps')
					.select((inner) => inner.fn.sum<string | null>('recipe_steps.timer_seconds').as('seconds'))
					.whereRef('recipe_steps.recipe_id', '=', 'recipes.id')
					.as('timer_seconds'),
			])
			.where('recipes.household_id', '=', householdId.toString())
			.orderBy('recipes.created_at', 'desc')
			.execute();

		const matcher = productMatcher(products);

		return records.map((record) => ({
			id: record.id,
			title: record.title,
			description: record.description,
			baseServings: record.base_servings,
			ingredientNames: record.ingredients.map(({ name }) => name),
			missingCount: missingProducts(record.ingredients, matcher),
			stepCount: Number(record.step_count),
			timerSeconds: Number(record.timer_seconds),
			createdAt: record.created_at,
			updatedAt: record.updated_at,
		}));
	}
}
