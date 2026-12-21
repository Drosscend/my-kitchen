import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { INGREDIENT_CATEGORY_VALUES } from '#inventory/domain/catalog';
import { ExpiryWarningRepository } from '#inventory/repositories/expiry_warning_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { NotCreatorError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type UpdateExpiryWarningsResult = Result<void, NotCreatorError>;

/**
 * The warning days are a setting of the household, which only its creator
 * changes. They come as a full set: a category left out, or a null day, goes
 * back to the catalog value.
 */
@inject()
export class UpdateExpiryWarnings {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		warnings: vine
			.array(
				vine.object({
					category: vine.enum(INGREDIENT_CATEGORY_VALUES),
					perishable: vine.number().withoutDecimals().min(0).max(365).nullable(),
					shelfStable: vine.number().withoutDecimals().min(0).max(365).nullable(),
				}),
			)
			.distinct('category'),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly warnings: ExpiryWarningRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof UpdateExpiryWarnings.validator>,
	): Promise<UpdateExpiryWarningsResult> {
		const { householdId, warnings } = await UpdateExpiryWarnings.validator.validate(input);

		return this.transactions.run(async (): Promise<UpdateExpiryWarningsResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (role !== 'creator') {
				return err({ type: 'not_creator' });
			}

			await this.warnings.replace(householdId, warnings);

			return ok(undefined);
		});
	}
}
