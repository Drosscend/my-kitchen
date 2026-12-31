import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { IngredientRepository } from '#inventory/repositories/ingredient_repository';
import { StockWriter, type StockChange } from '#inventory/services/stock_writer';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InvalidPackError } from '#inventory/domain/amount';
import type {
	BatchNotFoundError,
	IncompatibleUnitError,
	IngredientNotFoundError,
	RemovedBatch,
} from '#inventory/domain/ingredient';
import type { InferInput } from '@vinejs/vine/types';

type AdjustIngredientBatchResult = Result<
	StockChange & { taken: RemovedBatch },
	HouseholdNotFoundError | IngredientNotFoundError | BatchNotFoundError | InvalidPackError | IncompatibleUnitError
>;

@inject()
export class AdjustIngredientBatch {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
		batchId: vine.string(),
		delta: vine.number(),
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
		input: InferInput<typeof AdjustIngredientBatch.validator>,
	): Promise<AdjustIngredientBatchResult> {
		const { householdId, id, batchId, delta } = await AdjustIngredientBatch.validator.validate(input);

		return this.transactions.run(async (): Promise<AdjustIngredientBatchResult> => {
			await this.household.acquire(householdId);
			const ingredient = await this.ingredients.lock(householdId, id);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			if (!ingredient) {
				return err({ type: 'ingredient_not_found' });
			}

			const adjusted = ingredient.withBatchAdjusted(batchId, delta, new Date());

			if (!adjusted.ok) {
				return adjusted;
			}

			const change = await this.stock.save(actor, ingredient, adjusted.value.ingredient);

			return ok({ ...change, taken: adjusted.value.taken });
		});
	}
}
