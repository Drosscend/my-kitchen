import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { parseCatalogValues } from '#inventory/domain/catalog';
import { parsePack } from '#inventory/domain/ingredient';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { PantryProduct } from '#inventory/domain/pantry_product';

@inject()
export class PantryProductsQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier): Promise<PantryProduct[] | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		const records = await this.transactions
			.currentDatabase()
			.selectFrom('ingredients')
			.leftJoin('ingredient_batches', 'ingredient_batches.ingredient_id', 'ingredients.id')
			.select((column) => [
				'ingredients.id',
				'ingredients.name',
				'ingredients.unit',
				'ingredients.category',
				'ingredients.state',
				'ingredients.low_stock_threshold',
				'ingredients.last_batch_quantity',
				'ingredients.last_batch_container',
				'ingredients.last_batch_size',
				'ingredients.last_batch_size_unit',
				column.fn.coalesce(column.fn.sum<number>('ingredient_batches.quantity'), column.val(0)).as('quantity'),
			])
			.where('ingredients.household_id', '=', householdId.toString())
			.groupBy('ingredients.id')
			.orderBy('ingredients.name')
			.execute();

		return records.map((record) => ({
			id: record.id,
			name: record.name,
			...parseCatalogValues(record),
			quantity: record.quantity,
			lowStockThreshold: record.low_stock_threshold,
			lastBatchQuantity: record.last_batch_quantity,
			lastPack: parsePack({
				container: record.last_batch_container,
				size: record.last_batch_size,
				size_unit: record.last_batch_size_unit,
			}),
		}));
	}
}
