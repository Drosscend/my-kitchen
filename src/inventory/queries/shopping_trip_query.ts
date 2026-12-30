import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { parseAmount, type Amount } from '#inventory/domain/amount';
import { parseCategory, type IngredientCategory } from '#inventory/domain/catalog';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

export interface ShoppingTripView {
	id: string;
	boughtOn: string;
	shop: string | null;
	total: number | null;
	nonFoodTotal: number | null;
	storedCount: number;
	items: {
		name: string;
		category: IngredientCategory;
		amount: Amount | null;
		/**
		 * False for what nobody eats, such as detergent.
		 */
		isFood: boolean;
		price: number | null;
	}[];
}

@inject()
export class ShoppingTripQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier, id: string): Promise<ShoppingTripView | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		const trip = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_trips')
			.select(['id', 'bought_on as boughtOn', 'shop', 'total', 'non_food_total as nonFoodTotal'])
			.where('household_id', '=', householdId.toString())
			.where('id', '=', id)
			.executeTakeFirst();

		if (!trip) {
			return null;
		}

		const items = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_trip_items')
			.select(['name', 'category', 'is_food', 'price', 'quantity', 'unit', 'container', 'size'])
			.where('trip_id', '=', id)
			.orderBy('id')
			.execute();

		return {
			...trip,
			storedCount: items.filter((item) => item.is_food).length,
			items: items.map((item) => ({
				name: item.name,
				category: parseCategory(item.category),
				amount: parseAmount(item),
				isFood: item.is_food,
				price: item.price,
			})),
		};
	}
}
