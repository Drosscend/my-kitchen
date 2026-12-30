import { inject } from '@adonisjs/core';
import { parseCategory } from '#inventory/domain/catalog';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { Aisle } from '#inventory/domain/aisle';
import type { ShoppingPlace } from '#inventory/domain/shopping_place';

@inject()
export class ShoppingPlaceRepository {
	constructor(private readonly transactions: TransactionManager) {}

	async listForAisle(householdId: HouseholdIdentifier, aisle: Aisle): Promise<ShoppingPlace[]> {
		const records = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_places')
			.select(['product_key', 'category'])
			.where('household_id', '=', householdId.toString())
			.where('aisle', '=', aisle)
			.orderBy('position')
			.execute();

		return records.map((record) => ({
			productKey: record.product_key,
			category: parseCategory(record.category),
		}));
	}

	async replaceAisle(householdId: HouseholdIdentifier, aisle: Aisle, places: ShoppingPlace[]) {
		await this.transactions
			.currentDatabase()
			.deleteFrom('shopping_places')
			.where('household_id', '=', householdId.toString())
			.where('aisle', '=', aisle)
			.execute();

		await this.transactions
			.currentDatabase()
			.insertInto('shopping_places')
			.values(
				places.map(({ productKey, category }, position) => ({
					household_id: householdId.toString(),
					aisle,
					product_key: productKey,
					category,
					position,
				})),
			)
			.execute();
	}
}
