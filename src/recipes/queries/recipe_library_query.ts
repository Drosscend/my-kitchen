import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

/**
 * `timerSeconds` adds up the step timers: cooking and resting, not the
 * preparation.
 */
export interface RecipeSummary {
	id: string;
	title: string;
	description: string | null;
	baseServings: number;
	ingredientNames: string[];
	stepCount: number;
	timerSeconds: number;
	createdAt: Date;
	updatedAt: Date;
}

/**
 * The recipes of a household, the latest first. Null for a stranger.
 */
@inject()
export class RecipeLibraryQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier): Promise<RecipeSummary[] | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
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
				eb
					.selectFrom('recipe_ingredients')
					.select((inner) =>
						inner.fn
							.agg<string[] | null>('array_agg', ['recipe_ingredients.name'])
							.orderBy('recipe_ingredients.position')
							.as('names'),
					)
					.whereRef('recipe_ingredients.recipe_id', '=', 'recipes.id')
					.as('ingredient_names'),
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

		return records.map((record) => ({
			id: record.id,
			title: record.title,
			description: record.description,
			baseServings: record.base_servings,
			ingredientNames: record.ingredient_names ?? [],
			stepCount: Number(record.step_count),
			timerSeconds: Number(record.timer_seconds),
			createdAt: record.created_at,
			updatedAt: record.updated_at,
		}));
	}
}
