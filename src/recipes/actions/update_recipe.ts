import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { UpdateShoppingNeeds } from '#recipes/actions/update_shopping_needs';
import {
	createRecipeContent,
	type InvalidRecipeError,
	type Recipe,
	type RecipeNotFoundError,
} from '#recipes/domain/recipe';
import { recipeSchema } from '#recipes/domain/recipe_schema';
import { RecipeRepository } from '#recipes/repositories/recipe_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type UpdateRecipeResult = Result<Recipe, HouseholdNotFoundError | RecipeNotFoundError | InvalidRecipeError>;

/**
 * When two members save the recipe, the last one wins.
 */
@inject()
export class UpdateRecipe {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
		recipe: recipeSchema,
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly recipes: RecipeRepository,
		private readonly updateShoppingNeeds: UpdateShoppingNeeds,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof UpdateRecipe.validator>): Promise<UpdateRecipeResult> {
		const { householdId, id, recipe: written } = await UpdateRecipe.validator.validate(input);

		return this.transactions.run(async (): Promise<UpdateRecipeResult> => {
			await this.household.acquire(householdId);
			const recipe = await this.recipes.lock(householdId, id);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			if (!recipe) {
				return err({ type: 'recipe_not_found' });
			}

			const content = createRecipeContent(written);

			if (!content.ok) {
				return content;
			}

			const updated = recipe.withContent(content.value, new Date());
			await this.recipes.replace(updated);
			await this.updateShoppingNeeds.execute(actor, { householdId: householdId.toString() });

			return ok(updated);
		});
	}
}
