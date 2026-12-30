import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { CONTAINER_VALUES, EXPIRY_KIND_VALUES, INGREDIENT_UNIT_VALUES } from '#inventory/domain/catalog';
import {
	validateNewExpiryDate,
	type InvalidExpiryDateError,
	type MissingExpiryDateError,
} from '#inventory/domain/expiry';
import { StockChanged } from '#inventory/events/stock_changed';
import { IngredientRepository } from '#inventory/repositories/ingredient_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InvalidPackError } from '#inventory/domain/amount';
import type { IncompatibleUnitError, Ingredient, IngredientNotFoundError } from '#inventory/domain/ingredient';
import type { InferInput } from '@vinejs/vine/types';

type AddIngredientBatchResult = Result<
	Ingredient,
	| HouseholdNotFoundError
	| IngredientNotFoundError
	| InvalidExpiryDateError
	| MissingExpiryDateError
	| InvalidPackError
	| IncompatibleUnitError
>;

@inject()
export class AddIngredientBatch {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
		quantity: vine.number().positive(),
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
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof AddIngredientBatch.validator>,
	): Promise<AddIngredientBatchResult> {
		const { householdId, id, ...batch } = await AddIngredientBatch.validator.validate(input);

		return this.transactions.run(async (): Promise<AddIngredientBatchResult> => {
			await this.household.acquire(householdId);
			const ingredient = await this.ingredients.lock(householdId, id);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			if (!ingredient) {
				return err({ type: 'ingredient_not_found' });
			}

			const expiresOn = validateNewExpiryDate(ingredient, batch.expiresOn);

			if (!expiresOn.ok) {
				return expiresOn;
			}

			const restocked = ingredient.withBatch(
				{ ...batch, unit: batch.unit ?? ingredient.unit, expiresOn: expiresOn.value },
				new Date(),
			);

			if (restocked.ok) {
				await this.ingredients.update(restocked.value);
				await StockChanged.dispatch(actor, householdId);
			}

			return restocked;
		});
	}
}
