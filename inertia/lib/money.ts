import { usePage } from '@inertiajs/react';

/**
 * Money is counted in cents. Null for what is no amount: "12,345" or "vingt".
 */
export function parseMoney(text: string) {
	const written = text.replaceAll(/\s/g, '');
	const match = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(written);

	return match ? Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0')) : null;
}

export function useMoneyFormat(currency: string) {
	const { locale } = usePage().props;
	const money = new Intl.NumberFormat(locale, { style: 'currency', currency });
	const signed = new Intl.NumberFormat(locale, { style: 'currency', currency, signDisplay: 'exceptZero' });
	const rounded = new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 });
	const round = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });

	return {
		money: (cents: number) => money.format(cents / 100),
		change: (cents: number) => signed.format(cents / 100),
		/**
		 * An estimate says no cents, and never nothing.
		 */
		rounded: (cents: number) => rounded.format(Math.max(1, Math.round(cents / 100))),
		round: (cents: number) => round.format(cents / 100),
		field: (cents: number) =>
			(cents / 100).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false }),
		symbol: money.formatToParts(0).find(({ type }) => type === 'currency')?.value ?? currency,
	};
}

/**
 * What the fields of a payment say, and why it cannot be saved yet.
 */
export function readPayment({ total, nonFood }: { total: string; nonFood: string }) {
	const totalCents = parseMoney(total);
	const nonFoodCents = parseMoney(nonFood);
	const isTotalInvalid = total.trim() !== '' && !totalCents;
	const isNonFoodInvalid = nonFood.trim() !== '' && nonFoodCents === null;

	return {
		total: totalCents,
		nonFoodTotal: nonFoodCents,
		isTotalInvalid,
		isNonFoodInvalid,
		isOverTotal: !isTotalInvalid && nonFoodCents !== null && nonFoodCents > (totalCents ?? 0),
	};
}
