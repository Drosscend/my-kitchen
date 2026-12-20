import { inject } from '@adonisjs/core';
import { err, ok, type Result } from '#core/result';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { ExpiryWarningRepository } from '#inventory/repositories/expiry_warning_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { NotCreatorError } from '#households/domain/household';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { UserIdentifier } from '#identity/domain/user_identifier';
import type { IngredientCategory } from '#inventory/domain/catalog';
import type { CustomWarningDays } from '#inventory/domain/expiry';

export interface UpdateExpiryWarningsParams {
	householdId: HouseholdIdentifier;
	actorId: UserIdentifier;
	/**
	 * The full set of custom days: a category left out, or a null day,
	 * goes back to the catalog value.
	 */
	warnings: (CustomWarningDays & { category: IngredientCategory })[];
}

export type UpdateExpiryWarningsResult = Result<void, NotCreatorError>;

/**
 * The warning days are a setting of the household, which only its
 * creator changes.
 */
@inject()
export class UpdateExpiryWarnings {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly warnings: ExpiryWarningRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(params: UpdateExpiryWarningsParams): Promise<UpdateExpiryWarningsResult> {
		const role = await this.roles.execute(params.householdId, params.actorId);

		if (role !== 'creator') {
			return err({ type: 'not_creator' });
		}

		await this.transactions.run(() => this.warnings.replace(params.householdId, params.warnings));

		return ok(undefined);
	}
}
