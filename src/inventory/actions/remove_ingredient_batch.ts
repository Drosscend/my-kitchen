import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { batchAmount } from '#inventory/domain/ingredient';
import { IngredientRepository } from '#inventory/repositories/ingredient_repository';
import { StockWriter, type StockChange } from '#inventory/services/stock_writer';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { Amount } from '#inventory/domain/amount';
import type { Expiry } from '#inventory/domain/expiry';
import type { BatchNotFoundError, IngredientNotFoundError } from '#inventory/domain/ingredient';
import type { InferInput } from '@vinejs/vine/types';

/**
 * What `AddIngredientBatch` needs to put it back.
 */
interface RemovedBatch extends Amount {
	expiry: Expiry | null;
}

type RemoveIngredientBatchResult = Result<
	StockChange & { removed: RemovedBatch },
	HouseholdNotFoundError | IngredientNotFoundError | BatchNotFoundError
>;

@inject()
export class RemoveIngredientBatch {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
		batchId: vine.string(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly ingredients: IngredientRepository,
		private readonly stock: StockWriter,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof RemoveIngredientBatch.validator>,
	): Promise<RemoveIngredientBatchResult> {
		const { householdId, id, batchId } = await RemoveIngredientBatch.validator.validate(input);

		return this.transactions.run(async (): Promise<RemoveIngredientBatchResult> => {
			await this.household.acquire(householdId);
			const ingredient = await this.ingredients.lock(householdId, id);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			if (!ingredient) {
				return err({ type: 'ingredient_not_found' });
			}

			const updated = ingredient.withoutBatch(batchId, new Date());

			if (!updated.ok) {
				return updated;
			}

			const { removed } = updated.value;

			const change = await this.stock.save(actor, ingredient, updated.value.ingredient);

			return ok({ ...change, removed: { ...batchAmount(removed, ingredient.unit), expiry: removed.expiry } });
		});
	}
}
