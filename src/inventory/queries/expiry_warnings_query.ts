import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { INGREDIENT_CATEGORIES, INGREDIENT_CATEGORY_VALUES, type IngredientCategory } from '#inventory/domain/catalog';
import { warningDaysFor, type CustomWarningDays, type WarningDays } from '#inventory/domain/expiry';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

export interface ExpiryWarningView {
	category: IngredientCategory;
	categoryLabel: string;
	custom: CustomWarningDays;
	defaults: WarningDays;
	warningDays: WarningDays;
}

/**
 * The warning days of every category for a member of the household, null for
 * anyone else.
 */
@inject()
export class ExpiryWarningsQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: Pick<User, 'id'>, householdId: HouseholdIdentifier): Promise<ExpiryWarningView[] | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		const records = await this.transactions
			.currentDatabase()
			.selectFrom('expiry_warnings')
			.select(['category', 'perishable_days', 'shelf_stable_days'])
			.where('household_id', '=', householdId.toString())
			.execute();

		const byCategory = new Map(records.map((record) => [record.category, record]));

		return INGREDIENT_CATEGORY_VALUES.map((category) => {
			const record = byCategory.get(category);

			const custom = {
				perishable: record?.perishable_days ?? null,
				shelfStable: record?.shelf_stable_days ?? null,
			};

			return {
				category,
				categoryLabel: INGREDIENT_CATEGORIES[category].label,
				custom,
				defaults: warningDaysFor(category),
				warningDays: warningDaysFor(category, custom),
			};
		});
	}
}
