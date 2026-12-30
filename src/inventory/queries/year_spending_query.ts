import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { today } from '#core/dates';
import { yearlySpending } from '#inventory/domain/spending';
import { InventorySettingsQuery } from '#inventory/queries/inventory_settings_query';
import { PriceBookQuery } from '#inventory/queries/price_book_query';
import { ShoppingTripsQuery } from '#inventory/queries/shopping_trips_query';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { YearPrices } from '#inventory/domain/price';
import type { InferInput } from '@vinejs/vine/types';

export type YearSpendingView = ReturnType<typeof yearlySpending> &
	Pick<YearPrices, 'rises' | 'falls' | 'dearest'> & {
		/**
		 * What the change owes to the prices and what it owes to the purchases, in cents.
		 */
		causes: { prices: number; purchases: number; comparedCount: number } | null;
	};

/**
 * Null as well once the household follows no price: a year only tells money.
 */
@inject()
export class YearSpendingQuery {
	static readonly validator = vine.create({
		year: vine.number().withoutDecimals().range([2000, 2100]).optional(),
	});

	constructor(
		private readonly settings: InventorySettingsQuery,
		private readonly shoppingTrips: ShoppingTripsQuery,
		private readonly priceBook: PriceBookQuery,
	) {}

	async execute(
		actor: User,
		householdId: HouseholdIdentifier,
		input: InferInput<typeof YearSpendingQuery.validator>,
	): Promise<YearSpendingView | null> {
		const { year } = await YearSpendingQuery.validator.validate(input);
		const settings = await this.settings.execute(actor, householdId);
		const trips = await this.shoppingTrips.execute(actor, householdId);
		const book = await this.priceBook.execute(actor, householdId);

		if (!settings?.tracksPrices || !trips || !book) {
			return null;
		}

		const currentDay = today(actor.timeZone);
		const spending = yearlySpending(trips, year ?? Number(currentDay.slice(0, 4)), currentDay);
		const { effect, comparedCount, ...prices } = book.yearOf(spending.year);

		return {
			...spending,
			...prices,
			causes:
				spending.change === null || comparedCount === 0
					? null
					: { prices: effect, purchases: spending.change - effect, comparedCount },
		};
	}
}
