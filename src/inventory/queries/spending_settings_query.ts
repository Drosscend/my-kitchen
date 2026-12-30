import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { defaultSpendingSettings, parseCurrency, type SpendingSettings } from '#inventory/domain/spending';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

export interface SpendingSettingsView extends SpendingSettings {
	canManage: boolean;
}

@inject()
export class SpendingSettingsQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier): Promise<SpendingSettingsView | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		const record = await this.transactions
			.currentDatabase()
			.selectFrom('spending_settings')
			.select(['is_tracked', 'currency'])
			.where('household_id', '=', householdId.toString())
			.executeTakeFirst();

		const settings = record
			? { isTracked: record.is_tracked, currency: parseCurrency(record.currency) }
			: defaultSpendingSettings(actor.locale);

		return { ...settings, canManage: role === 'creator' };
	}
}
