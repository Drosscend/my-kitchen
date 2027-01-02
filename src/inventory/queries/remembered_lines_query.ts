import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { parseCategory } from '#inventory/domain/catalog';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { RememberedLine } from '#inventory/domain/receipt';

/**
 * The lines of the receipts stored, the last one first.
 */
@inject()
export class RememberedLinesQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier): Promise<RememberedLine[] | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		const records = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_trip_items')
			.innerJoin('shopping_trips', 'shopping_trips.id', 'shopping_trip_items.trip_id')
			.select([
				'shopping_trip_items.trip_id as tripId',
				'shopping_trips.shop',
				'shopping_trip_items.text',
				'shopping_trip_items.ingredient_id as ingredientId',
				'shopping_trip_items.name',
				'shopping_trip_items.category',
				'shopping_trip_items.is_food as isFood',
			])
			.where('shopping_trips.household_id', '=', householdId.toString())
			.where('shopping_trips.shop', 'is not', null)
			.where('shopping_trip_items.text', 'is not', null)
			.$narrowType<{ shop: string; text: string }>()
			.orderBy('shopping_trips.created_at', 'desc')
			.orderBy('shopping_trip_items.id', 'desc')
			.execute();

		return records.map((record) => ({ ...record, category: parseCategory(record.category) }));
	}
}
