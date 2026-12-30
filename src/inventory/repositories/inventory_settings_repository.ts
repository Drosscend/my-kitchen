import { inject } from '@adonisjs/core';
import { parseCurrency } from '#inventory/domain/spending';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { InventorySettings } from '#inventory/domain/inventory_settings';

@inject()
export class InventorySettingsRepository {
	constructor(private readonly transactions: TransactionManager) {}

	async find(householdId: HouseholdIdentifier): Promise<InventorySettings | null> {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('inventory_settings')
			.select(['tracks_expiry', 'tracks_prices', 'currency'])
			.where('household_id', '=', householdId.toString())
			.executeTakeFirst();

		return record
			? {
					tracksExpiry: record.tracks_expiry,
					tracksPrices: record.tracks_prices,
					currency: parseCurrency(record.currency),
				}
			: null;
	}

	/**
	 * The first payment settles the currency: a member who reads another language must not see it change.
	 */
	async settle(householdId: HouseholdIdentifier, { tracksExpiry, tracksPrices, currency }: InventorySettings) {
		await this.transactions
			.currentDatabase()
			.insertInto('inventory_settings')
			.values({
				household_id: householdId.toString(),
				tracks_expiry: tracksExpiry,
				tracks_prices: tracksPrices,
				currency,
			})
			.onConflict((conflict) => conflict.column('household_id').doNothing())
			.execute();
	}

	async save(householdId: HouseholdIdentifier, { tracksExpiry, tracksPrices, currency }: InventorySettings) {
		const settings = { tracks_expiry: tracksExpiry, tracks_prices: tracksPrices, currency };

		await this.transactions
			.currentDatabase()
			.insertInto('inventory_settings')
			.values({ household_id: householdId.toString(), ...settings })
			.onConflict((conflict) => conflict.column('household_id').doUpdateSet(settings))
			.execute();
	}
}
