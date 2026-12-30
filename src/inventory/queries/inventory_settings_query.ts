import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { defaultInventorySettings, type InventorySettings } from '#inventory/domain/inventory_settings';
import { parseCurrency } from '#inventory/domain/spending';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

export interface InventorySettingsView extends InventorySettings {
	canManage: boolean;
}

@inject()
export class InventorySettingsQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: Pick<User, 'id' | 'locale'>,
		householdId: HouseholdIdentifier,
	): Promise<InventorySettingsView | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		const record = await this.transactions
			.currentDatabase()
			.selectFrom('inventory_settings')
			.select(['tracks_expiry', 'tracks_prices', 'currency'])
			.where('household_id', '=', householdId.toString())
			.executeTakeFirst();

		const settings = record
			? {
					tracksExpiry: record.tracks_expiry,
					tracksPrices: record.tracks_prices,
					currency: parseCurrency(record.currency),
				}
			: defaultInventorySettings(actor.locale);

		return { ...settings, canManage: role === 'creator' };
	}
}
