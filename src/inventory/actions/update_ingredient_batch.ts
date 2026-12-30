import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { CONTAINER_VALUES, EXPIRY_KIND_VALUES, INGREDIENT_UNIT_VALUES } from '#inventory/domain/catalog';
import { validateExpiryDate, type InvalidExpiryDateError } from '#inventory/domain/expiry';
import { IngredientRepository } from '#inventory/repositories/ingredient_repository';
import { StockWriter, type StockChange } from '#inventory/services/stock_writer';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InvalidPackError } from '#inventory/domain/amount';
import type { BatchNotFoundError, IncompatibleUnitError, IngredientNotFoundError } from '#inventory/domain/ingredient';
import type { InferInput } from '@vinejs/vine/types';

type UpdateIngredientBatchResult = Result<
	StockChange,
	| HouseholdNotFoundError
	| IngredientNotFoundError
	| BatchNotFoundError
	| InvalidExpiryDateError
	| InvalidPackError
	| IncompatibleUnitError
>;

@inject()
export class UpdateIngredientBatch {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
		batchId: vine.string(),
		quantity: vine.number().positive().optional(),
		unit: vine.enum(INGREDIENT_UNIT_VALUES).optional(),
		container: vine.enum(CONTAINER_VALUES).nullable().optional(),
		size: vine.number().positive().nullable().optional(),
		expiresOn: vine
			.string()
			.regex(/^\d{4}-\d{2}-\d{2}$/)
			.nullable()
			.optional(),
		expiryKind: vine.enum(EXPIRY_KIND_VALUES).optional(),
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
		input: InferInput<typeof UpdateIngredientBatch.validator>,
	): Promise<UpdateIngredientBatchResult> {
		const { householdId, id, batchId, ...changes } = await UpdateIngredientBatch.validator.validate(input);
		const expiresOn = changes.expiresOn ? validateExpiryDate(changes.expiresOn) : ok(null);

		if (!expiresOn.ok) {
			return expiresOn;
		}

		return this.transactions.run(async (): Promise<UpdateIngredientBatchResult> => {
			await this.household.acquire(householdId);
			const ingredient = await this.ingredients.lock(householdId, id);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			if (!ingredient) {
				return err({ type: 'ingredient_not_found' });
			}

			const updated = ingredient.withBatchChanges(batchId, changes, new Date());

			if (!updated.ok) {
				return updated;
			}

			const change = await this.stock.save(actor, ingredient, updated.value);

			return ok(change);
		});
	}
}
