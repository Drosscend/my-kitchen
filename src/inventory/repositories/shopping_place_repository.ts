import { inject } from '@adonisjs/core';
import { parseAisle } from '#inventory/domain/aisle';
import { parseCategory } from '#inventory/domain/catalog';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { ShoppingPlace } from '#inventory/domain/shopping_place';

@inject()
export class ShoppingPlaceRepository {
	constructor(private readonly transactions: TransactionManager) {}

	async listForHousehold(householdId: HouseholdIdentifier): Promise<ShoppingPlace[]> {
		const records = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_places')
			.select(['name', 'category', 'usual_aisle', 'aisle'])
			.where('household_id', '=', householdId.toString())
			.orderBy('position')
			.execute();

		return records.map((record) => ({
			name: record.name,
			category: parseCategory(record.category),
			usualAisle: parseAisle(record.usual_aisle),
			aisle: parseAisle(record.aisle),
		}));
	}

	async replace(householdId: HouseholdIdentifier, places: ShoppingPlace[]) {
		await this.transactions
			.currentDatabase()
			.deleteFrom('shopping_places')
			.where('household_id', '=', householdId.toString())
			.execute();

		await this.transactions
			.currentDatabase()
			.insertInto('shopping_places')
			.values(
				places.map(({ name, category, usualAisle, aisle }, position) => ({
					household_id: householdId.toString(),
					name,
					category,
					usual_aisle: usualAisle,
					aisle,
					position,
				})),
			)
			.execute();
	}
}
