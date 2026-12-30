import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { UpdateShoppingNeeds } from '#recipes/actions/update_shopping_needs';
import { RecipeRepository } from '#recipes/repositories/recipe_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { RecipeNotFoundError } from '#recipes/domain/recipe';
import type { InferInput } from '@vinejs/vine/types';

type DeleteRecipeResult = Result<void, HouseholdNotFoundError | RecipeNotFoundError>;

@inject()
export class DeleteRecipe {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly recipes: RecipeRepository,
		private readonly updateShoppingNeeds: UpdateShoppingNeeds,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof DeleteRecipe.validator>): Promise<DeleteRecipeResult> {
		const { householdId, id } = await DeleteRecipe.validator.validate(input);

		return this.transactions.run(async (): Promise<DeleteRecipeResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			const isDeleted = await this.recipes.delete(householdId, id);

			if (!isDeleted) {
				return err({ type: 'recipe_not_found' });
			}

			await this.updateShoppingNeeds.execute(actor, { householdId: householdId.toString() });

			return ok(undefined);
		});
	}
}
