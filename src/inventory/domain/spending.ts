import { DateTime } from 'luxon';
import type { Locale } from '#core/domain/locale';

export const CURRENCY_VALUES = ['EUR', 'PLN', 'BRL', 'GBP', 'USD', 'CHF', 'CAD'] as const;

export type Currency = (typeof CURRENCY_VALUES)[number];

export interface SpendingSettings {
	isTracked: boolean;
	currency: Currency;
}

export interface ShoppingTripNotFoundError {
	type: 'shopping_trip_not_found';
}

/**
 * More was not food than was paid.
 */
export interface NonFoodOverTotalError {
	type: 'non_food_over_total';
}

/**
 * Until a member chooses: spending is followed, in the currency most readers of the language pay with.
 */
export function defaultSpendingSettings(locale: Locale): SpendingSettings {
	const currencies: Partial<Record<Locale, Currency>> = { 'pl': 'PLN', 'pt-BR': 'BRL' };

	return { isTracked: true, currency: currencies[locale] ?? 'EUR' };
}

export function parseCurrency(value: string): Currency {
	const currency = CURRENCY_VALUES.find((candidate) => candidate === value);

	if (!currency) {
		throw new Error(`Unknown currency stored: ${value}`);
	}

	return currency;
}

const COMMON_SHOPS: Record<Locale, string[]> = {
	'fr': ['Carrefour', 'Lidl', 'E.Leclerc', 'Auchan', 'Intermarché'],
	'en': ['Tesco', 'Lidl', 'Aldi'],
	'de': ['REWE', 'EDEKA', 'Lidl', 'Aldi', 'Kaufland'],
	'es': ['Mercadona', 'Carrefour', 'Lidl'],
	'pt-BR': ['Carrefour', 'Pão de Açúcar', 'Assaí'],
	'it': ['Coop', 'Conad', 'Lidl'],
	'pl': ['Biedronka', 'Lidl', 'Kaufland'],
	'nl': ['Albert Heijn', 'Jumbo', 'Lidl'],
};

/**
 * The shops of the household, the last one first, then those of the country.
 */
export function suggestedShops(recent: string[], locale: Locale) {
	return [...new Set([...recent, ...COMMON_SHOPS[locale]])].slice(0, 3);
}

interface PaidTrip {
	boughtOn: string;
	total: number | null;
	nonFoodTotal: number | null;
}

export interface MonthSpending {
	/**
	 * In cents, as every amount of money.
	 */
	total: number;
	food: number;
	nonFood: number;
}

function spendingOf(trips: PaidTrip[]): MonthSpending {
	const total = trips.reduce((sum, trip) => sum + (trip.total ?? 0), 0);
	const nonFood = trips.reduce((sum, trip) => sum + (trip.nonFoodTotal ?? 0), 0);

	return { total, nonFood, food: total - nonFood };
}

function monthAfter(month: string, count: number) {
	return DateTime.fromISO(month, { zone: 'utc' }).plus({ months: count }).toFormat('yyyy-MM');
}

export interface TripMonth<TTrip> {
	month: string;
	total: number;
	trips: TTrip[];
}

/**
 * Every month with a trip, the last one first, as the trips come.
 */
export function tripsByMonth<TTrip extends PaidTrip>(trips: TTrip[]): TripMonth<TTrip>[] {
	return [...Map.groupBy(trips, ({ boughtOn }) => boughtOn.slice(0, 7))].map(([month, monthTrips]) => ({
		month,
		total: spendingOf(monthTrips).total,
		trips: monthTrips,
	}));
}

const COMPARED_MONTHS = 6;

/**
 * A month beside the six last ones, or those before it once it is older. A month to come is the current one.
 */
export function monthlySpending<TTrip extends PaidTrip>(trips: TTrip[], asked: string, currentMonth: string) {
	const month = asked > currentMonth ? currentMonth : asked;
	const lastMonth = month > monthAfter(currentMonth, -COMPARED_MONTHS) ? currentMonth : month;
	const byMonth = Map.groupBy(trips, ({ boughtOn }) => boughtOn.slice(0, 7));
	const spending = spendingOf(byMonth.get(month) ?? []);
	const previous = spendingOf(byMonth.get(monthAfter(month, -1)) ?? []);

	return {
		month,
		previousMonth: monthAfter(month, -1),
		nextMonth: month === currentMonth ? null : monthAfter(month, 1),
		spending,
		/**
		 * Null when one of the two months tells nothing: spending 0 is no saving.
		 */
		change:
			spending.total > 0 && previous.total > 0
				? {
						total: spending.total - previous.total,
						food: spending.food - previous.food,
						nonFood: spending.nonFood - previous.nonFood,
					}
				: null,
		months: Array.from({ length: COMPARED_MONTHS }, (_, index) => {
			const compared = monthAfter(lastMonth, index + 1 - COMPARED_MONTHS);

			return { month: compared, total: spendingOf(byMonth.get(compared) ?? []).total };
		}),
		trips: byMonth.get(month) ?? [],
	};
}
