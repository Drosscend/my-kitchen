import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { today } from '#core/dates';
import { monthlySpending } from '#inventory/domain/spending';
import { ShoppingTripsQuery } from '#inventory/queries/shopping_trips_query';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { ShoppingTripSummary } from '#inventory/queries/shopping_trips_query';
import type { InferInput } from '@vinejs/vine/types';

export type MonthSpendingView = ReturnType<typeof monthlySpending<ShoppingTripSummary>>;

@inject()
export class MonthSpendingQuery {
	static readonly validator = vine.create({
		month: vine
			.string()
			.regex(/^\d{4}-(0[1-9]|1[0-2])$/)
			.optional(),
	});

	constructor(private readonly shoppingTrips: ShoppingTripsQuery) {}

	async execute(
		actor: User,
		householdId: HouseholdIdentifier,
		input: InferInput<typeof MonthSpendingQuery.validator>,
	): Promise<MonthSpendingView | null> {
		const { month } = await MonthSpendingQuery.validator.validate(input);
		const trips = await this.shoppingTrips.execute(actor, householdId);
		const currentMonth = today(actor.timeZone).slice(0, 7);

		return trips && monthlySpending(trips, month ?? currentMonth, currentMonth);
	}
}
