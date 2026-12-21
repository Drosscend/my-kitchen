import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { createRecipeContent, Recipe, type InvalidRecipeError } from '#recipes/domain/recipe';
import { RecipeIdentifier } from '#recipes/domain/recipe_identifier';
import { recipeSchema } from '#recipes/domain/recipe_schema';
import { RecipeRepository } from '#recipes/repositories/recipe_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type AddRecipeResult = Result<Recipe, HouseholdNotFoundError | InvalidRecipeError>;

@inject()
export class AddRecipe {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		recipe: recipeSchema,
	});

	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly recipes: RecipeRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof AddRecipe.validator>): Promise<AddRecipeResult> {
		const { householdId, recipe: written } = await AddRecipe.validator.validate(input);

		return this.transactions.run(async (): Promise<AddRecipeResult> => {
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			const content = createRecipeContent(written);

			if (!content.ok) {
				return content;
			}

			const now = new Date();

			const recipe = Recipe.create({
				id: RecipeIdentifier.generate(),
				householdId,
				...content.value,
				createdAt: now,
				updatedAt: now,
			});

			await this.recipes.insert(recipe);

			return ok(recipe);
		});
	}
}
