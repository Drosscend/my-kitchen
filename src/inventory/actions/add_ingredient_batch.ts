import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { EXPIRY_KIND_VALUES } from '#inventory/domain/catalog';
import {
	validateNewExpiryDate,
	type InvalidExpiryDateError,
	type MissingExpiryDateError,
} from '#inventory/domain/expiry';
import { IngredientRepository } from '#inventory/repositories/ingredient_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { Ingredient, IngredientNotFoundError } from '#inventory/domain/ingredient';
import type { InferInput } from '@vinejs/vine/types';

type AddIngredientBatchResult = Result<
	Ingredient,
	HouseholdNotFoundError | IngredientNotFoundError | InvalidExpiryDateError | MissingExpiryDateError
>;

@inject()
export class AddIngredientBatch {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
		quantity: vine.number().positive(),
		expiresOn: vine
			.string()
			.regex(/^\d{4}-\d{2}-\d{2}$/)
			.nullable()
			.optional(),
		expiryKind: vine.enum(EXPIRY_KIND_VALUES).optional(),
	});

	constructor(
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

			const restocked = ingredient.withBatch({ ...batch, expiresOn: expiresOn.value }, new Date());
			await this.ingredients.update(restocked);

			return ok(restocked);
		});
	}
}
