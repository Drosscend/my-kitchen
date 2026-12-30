import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { sql } from 'kysely';
import { today } from '#core/dates';
import { parseCategory, type IngredientCategory } from '#inventory/domain/catalog';
import { monthlySpending } from '#inventory/domain/spending';
import { ShoppingTripsQuery } from '#inventory/queries/shopping_trips_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { ShoppingTripSummary } from '#inventory/queries/shopping_trips_query';
import type { InferInput } from '@vinejs/vine/types';

export type MonthSpendingView = ReturnType<typeof monthlySpending<ShoppingTripSummary>> & {
	/**
	 * What the receipts tell of the food, the dearest category first.
	 */
	categories: { category: IngredientCategory; total: number }[];
};

@inject()
export class MonthSpendingQuery {
	static readonly validator = vine.create({
		month: vine
			.string()
			.regex(/^\d{4}-(0[1-9]|1[0-2])$/)
			.optional(),
	});

	constructor(
		private readonly shoppingTrips: ShoppingTripsQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		householdId: HouseholdIdentifier,
		input: InferInput<typeof MonthSpendingQuery.validator>,
	): Promise<MonthSpendingView | null> {
		const { month } = await MonthSpendingQuery.validator.validate(input);
		const trips = await this.shoppingTrips.execute(actor, householdId);
		const currentMonth = today(actor.timeZone).slice(0, 7);

		if (!trips) {
			return null;
		}

		const spending = monthlySpending(trips, month ?? currentMonth, currentMonth);

		const records = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_trip_items')
			.innerJoin('shopping_trips', 'shopping_trips.id', 'shopping_trip_items.trip_id')
			.select((eb) => ['shopping_trip_items.category', eb.fn.sum<string>('shopping_trip_items.price').as('total')])
			.where('shopping_trips.household_id', '=', householdId.toString())
			.where(sql<string>`to_char(shopping_trips.bought_on, 'YYYY-MM')`, '=', spending.month)
			.where('shopping_trip_items.is_food', '=', true)
			.where('shopping_trip_items.price', '>', 0)
			.groupBy('shopping_trip_items.category')
			.orderBy('total', 'desc')
			.execute();

		return {
			...spending,
			categories: records.map(({ category, total }) => ({ category: parseCategory(category), total: Number(total) })),
		};
	}
}
