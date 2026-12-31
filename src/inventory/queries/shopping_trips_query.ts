import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { parseShop, type Shop } from '#inventory/domain/shop';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

export interface ShoppingTripSummary {
	id: string;
	boughtOn: string;
	shop: Shop | null;
	itemCount: number;
	total: number | null;
	nonFoodTotal: number | null;
}

@inject()
export class ShoppingTripsQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
	) {}

	/**
	 * The last trip first.
	 */
	async execute(actor: User, householdId: HouseholdIdentifier): Promise<ShoppingTripSummary[] | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		const records = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_trips')
			.select((eb) => [
				'id',
				'bought_on as boughtOn',
				'shop',
				'town',
				'total',
				'non_food_total as nonFoodTotal',
				eb
					.selectFrom('shopping_trip_items')
					.select((inner) => inner.fn.countAll<string>().as('count'))
					.whereRef('shopping_trip_items.trip_id', '=', 'shopping_trips.id')
					.as('item_count'),
			])
			.where('household_id', '=', householdId.toString())
			.orderBy('bought_on', 'desc')
			.orderBy('created_at', 'desc')
			.execute();

		return records.map(({ item_count: itemCount, shop, town, ...trip }) => ({
			...trip,
			shop: parseShop({ shop, town }),
			itemCount: Number(itemCount),
		}));
	}
}
