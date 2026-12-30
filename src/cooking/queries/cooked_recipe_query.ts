import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { sql } from 'kysely';
import { SESSION_CODE_PATTERN } from '#cooking/domain/cooking_session';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { InventorySettingsQuery } from '#inventory/queries/inventory_settings_query';
import { RecipePantryQuery, type RecipePantryView } from '#recipes/queries/recipe_pantry_query';
import { RecipeQuery } from '#recipes/queries/recipe_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

export interface CookedRecipeView {
	baseServings: number;
	ingredients: RecipePantryView[];
	tracksExpiry: boolean;
}

/**
 * What a session used of the pantry. Null for a guest who only holds the code, and once it left the pantry.
 */
@inject()
export class CookedRecipeQuery {
	static readonly validator = vine.create({ code: vine.string().regex(SESSION_CODE_PATTERN) });

	constructor(
		private readonly recipes: RecipeQuery,
		private readonly recipePantry: RecipePantryQuery,
		private readonly settings: InventorySettingsQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof CookedRecipeQuery.validator>): Promise<CookedRecipeView | null> {
		const { code } = await CookedRecipeQuery.validator.validate(input);

		const session = await this.transactions
			.currentDatabase()
			.selectFrom('cooking_sessions')
			.select(['household_id', sql<string>`recipe->>'id'`.as('recipe_id')])
			.where('code', '=', code)
			.where('expires_at', '>', new Date())
			.where('taken_out_at', 'is', null)
			.executeTakeFirst();

		if (!session?.household_id) {
			return null;
		}

		const householdId = HouseholdIdentifier.fromString(session.household_id);
		const recipe = await this.recipes.execute(actor, householdId, session.recipe_id);
		const ingredients = recipe && (await this.recipePantry.execute(actor, householdId, recipe.ingredients));

		const settings = await this.settings.execute(actor, householdId);

		return recipe && ingredients && settings
			? { baseServings: recipe.baseServings, ingredients, tracksExpiry: settings.tracksExpiry }
			: null;
	}
}
