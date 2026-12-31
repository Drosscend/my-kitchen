import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { StockChanged } from '#inventory/events/stock_changed';
import { IngredientRepository } from '#inventory/repositories/ingredient_repository';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { IngredientNotFoundError } from '#inventory/domain/ingredient';
import type { InferInput } from '@vinejs/vine/types';

type RemoveIngredientResult = Result<void, HouseholdNotFoundError | IngredientNotFoundError>;

@inject()
export class RemoveIngredient {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly ingredients: IngredientRepository,
		private readonly shoppingItems: ShoppingItemRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof RemoveIngredient.validator>): Promise<RemoveIngredientResult> {
		const { householdId, id } = await RemoveIngredient.validator.validate(input);

		return this.transactions.run(async (): Promise<RemoveIngredientResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			const listed = await this.shoppingItems.listForHousehold(householdId);
			const item = listed.find(({ ingredientId }) => ingredientId === id);

			// The item outlives its ingredient: it takes its own copy of the name, category and state it has now.
			if (item) {
				await this.shoppingItems.update(item);
			}

			const isRemoved = await this.ingredients.delete(householdId, id);

			if (!isRemoved) {
				return err({ type: 'ingredient_not_found' });
			}

			await StockChanged.dispatch(actor, householdId);

			return ok(undefined);
		});
	}
}
