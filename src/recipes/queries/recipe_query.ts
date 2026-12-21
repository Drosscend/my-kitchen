import { inject } from '@adonisjs/core';
import { jsonArrayFrom } from 'kysely/helpers/postgres';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { RecipeIngredientProperties, RecipeStepProperties } from '#recipes/domain/recipe';

/**
 * The recipe as a document: what the page renders, what a cooking
 * session freezes, what the assistant reads.
 */
export interface RecipeView {
	id: string;
	title: string;
	description: string | null;
	baseServings: number;
	notes: string | null;
	ingredients: RecipeIngredientProperties[];
	steps: RecipeStepProperties[];
}

/**
 * Null for a stranger, as for a recipe the household does not have.
 */
@inject()
export class RecipeQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier, id: string): Promise<RecipeView | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		const record = await this.transactions
			.currentDatabase()
			.selectFrom('recipes')
			.select((eb) => [
				'id',
				'title',
				'description',
				'base_servings as baseServings',
				'notes',
				jsonArrayFrom(
					eb
						.selectFrom('recipe_ingredients')
						.select(['ref', 'name', 'amount', 'unit'])
						.whereRef('recipe_ingredients.recipe_id', '=', 'recipes.id')
						.orderBy('position'),
				).as('ingredients'),
				jsonArrayFrom(
					eb
						.selectFrom('recipe_steps')
						.select(['ref', 'title', 'content', 'timer_seconds as timerSeconds'])
						.whereRef('recipe_steps.recipe_id', '=', 'recipes.id')
						.orderBy('position'),
				).as('steps'),
			])
			.where('household_id', '=', householdId.toString())
			.where('id', '=', id)
			.executeTakeFirst();

		return record ?? null;
	}
}
