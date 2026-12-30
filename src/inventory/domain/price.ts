import { DateTime } from 'luxon';
import { normalizeText, productKey } from '#core/text';
import { addAmounts, type Amount } from '#inventory/domain/amount';
import { NO_PACK, quantityInUnit, type Pack } from '#inventory/domain/ingredient';
import { isComparedWith, type Currency } from '#inventory/domain/spending';
import type { Container, IngredientCategory, IngredientUnit } from '#inventory/domain/catalog';

export interface PricedPurchase {
	tripId: string;
	boughtOn: string;
	shop: string | null;
	ingredientId: string | null;
	name: string;
	category: IngredientCategory;
	amount: Amount;
	/**
	 * Of the whole amount, in cents.
	 */
	price: number;
}

/**
 * The cents of a kilogram, of a litre, or of one piece or container.
 */
export interface UnitPrice {
	cents: number;
	currency: Currency;
	unit: IngredientUnit;
	container: Container | null;
}

export interface PriceHistory extends UnitPrice {
	/**
	 * Since the purchase before, whatever the shop; null for the first one.
	 */
	change: number | null;
	/**
	 * The last price of each shop over a year, the cheapest first.
	 */
	shops: { shop: string; boughtOn: string; cents: number; isCheapest: boolean }[];
	/**
	 * The last one first. `price` is what was paid for the whole amount, `cents` what one unit cost.
	 */
	purchases: {
		tripId: string;
		boughtOn: string;
		shop: string | null;
		amount: Amount;
		price: number;
		cents: number;
	}[];
}

interface PricedProduct {
	id: string | null;
	name: string;
}

function unitCents({ amount, price }: Pick<PricedPurchase, 'amount' | 'price'>) {
	return Math.round((price / amount.quantity) * (amount.unit === 'piece' ? 1 : 1000));
}

function shopKey(shop: string | null) {
	return normalizeText(shop ?? '');
}

/**
 * Two lines of a receipt for the same product are one purchase.
 */
function mergedByTrip(purchases: PricedPurchase[]) {
	return [...Map.groupBy(purchases, ({ tripId }) => tripId).values()].map(([first, ...others]) => ({
		...first,
		amount: others.reduce((sum, { amount }) => addAmounts(sum, amount) ?? sum, first.amount),
		price: others.reduce((sum, { price }) => sum + price, first.price),
	}));
}

/**
 * A receipt prints one line for a bunch of bananas: a loose piece bought alone may stand for several.
 */
function isCountSure({ amount }: Pick<PricedPurchase, 'amount'>) {
	return amount.unit !== 'piece' || amount.container !== null || amount.quantity > 1;
}

function countingOf(purchase: PricedPurchase) {
	const { unit, container } = purchase.amount;

	return unit === 'piece' ? `${container ?? 'loose'} ${isCountSure(purchase)}` : unit;
}

/**
 * A price per kilogram and a price per jar cannot be compared: those that count as the last purchase does are kept.
 */
function comparablePurchases(purchases: PricedPurchase[]) {
	const last = purchases.find(isCountSure) ?? purchases[0];

	return mergedByTrip(purchases.filter((purchase) => countingOf(purchase) === countingOf(last)));
}

const COMPARED_MONTHS = 12;

const RECENT_MONTHS = 3;

function monthsBefore(day: string, months: number) {
	return DateTime.fromISO(day, { zone: 'utc' }).minus({ months }).toFormat('yyyy-MM-dd');
}

export function isOldPrice(boughtOn: string, today: string) {
	return boughtOn < monthsBefore(today, RECENT_MONTHS);
}

function pricesByShop(purchases: PricedPurchase[]): PriceHistory['shops'] {
	const known = purchases.flatMap((purchase) =>
		purchase.shop === null ? [] : [{ shop: purchase.shop, boughtOn: purchase.boughtOn, cents: unitCents(purchase) }],
	);

	const [cheapest, ...others] = [...Map.groupBy(known, ({ shop }) => shopKey(shop)).values()]
		.map(([last]) => last)
		.toSorted((a, b) => a.cents - b.cents);

	return cheapest
		? [
				{ ...cheapest, isCheapest: others.length > 0 && cheapest.cents < others[0].cents },
				...others.map((shop) => ({ ...shop, isCheapest: false })),
			]
		: [];
}

/**
 * Below this, a price moves without anybody noticing.
 */
const NOTICED_PERCENT = 10;

function percentAbove(cents: number, base: number) {
	return base > 0 ? Math.round(((cents - base) / base) * 100) : 0;
}

/**
 * Where a product stands in a shop: at its best price, cheaper elsewhere, or with nothing to compare.
 */
export function shopStanding(shops: PriceHistory['shops'], shop: string) {
	const [best, ...others] = shops;

	if (others.length === 0) {
		return 'uncompared';
	}

	return shops.find((candidate) => candidate.shop === shop)?.cents === best.cents ? 'best' : 'elsewhere';
}

/**
 * Null unless the shop is cheaper than every other one by enough to notice.
 */
export function dealIn(shops: PriceHistory['shops'], shop: string) {
	const [best, next] = shops;

	if (!next || best.shop !== shop) {
		return null;
	}

	const percent = percentAbove(next.cents, best.cents);

	return percent >= NOTICED_PERCENT ? { best, next, percent } : null;
}

export interface PriceRise {
	cents: number;
	previousCents: number;
	previousOn: string;
	percent: number;
}

const SHOWN_CHANGES = 3;

const SHOWN_PRODUCTS = 5;

interface PriceChange extends UnitPrice {
	name: string;
	category: IngredientCategory;
	previousCents: number;
	percent: number;
}

export interface YearPrices {
	/**
	 * What the purchases of the year cost beyond the prices of the year before, in cents. Negative once prices fell.
	 */
	effect: number;
	comparedCount: number;
	rises: PriceChange[];
	falls: PriceChange[];
	/**
	 * The products most was paid for.
	 */
	dearest: { name: string; category: IngredientCategory; paid: number }[];
}

function boughtIn(purchases: PricedPurchase[], year: number) {
	return purchases.filter(({ boughtOn }) => boughtOn.startsWith(`${year}-`));
}

function averageOf(purchases: PricedPurchase[]) {
	if (purchases.length === 0) {
		return null;
	}

	const price = purchases.reduce((sum, purchase) => sum + purchase.price, 0);
	const quantity = purchases.reduce((sum, { amount }) => sum + amount.quantity, 0);
	const cents = unitCents({ amount: { ...purchases[0].amount, quantity }, price });

	return cents > 0 ? { price, cents } : null;
}

/**
 * The prices of a household, its purchases coming the last one first.
 */
export function priceBook(purchases: PricedPurchase[], currency: Currency, today: string) {
	const comparedSince = monthsBefore(today, COMPARED_MONTHS);

	const recentByShop = Map.groupBy(
		purchases.filter(({ shop, boughtOn }) => shop !== null && boughtOn >= comparedSince),
		({ shop }) => shopKey(shop),
	);

	const ranks = new Map(purchases.map((purchase, index) => [purchase, index]));
	const byIngredient = Map.groupBy(purchases, ({ ingredientId }) => ingredientId);
	const byName = Map.groupBy(purchases, ({ name }) => productKey(name));

	/**
	 * A purchase from before the product joined the pantry only bears its name.
	 */
	function purchasesOf({ id, name }: PricedProduct) {
		const linked = id === null ? [] : (byIngredient.get(id) ?? []);

		const namesakes = (byName.get(productKey(name)) ?? []).filter(
			({ ingredientId }) => id === null || ingredientId === null,
		);

		const found = [...new Set([...linked, ...namesakes])].toSorted((a, b) => (ranks.get(a) ?? 0) - (ranks.get(b) ?? 0));

		return found.length > 0 ? comparablePurchases(found) : [];
	}

	function priceOf(product: PricedProduct): UnitPrice | null {
		const last = purchasesOf(product).at(0);

		return last ? { cents: unitCents(last), currency, unit: last.amount.unit, container: last.amount.container } : null;
	}

	function historyOf(product: PricedProduct): PriceHistory | null {
		const found = purchasesOf(product);
		const price = priceOf(product);

		return (
			price && {
				...price,
				change: found.length > 1 ? unitCents(found[0]) - unitCents(found[1]) : null,
				shops: pricesByShop(
					found
						.filter(({ boughtOn }) => boughtOn >= comparedSince)
						.map((purchase) => ({
							...purchase,
							shop: recentByShop.get(shopKey(purchase.shop))?.[0].shop ?? null,
						})),
				),
				purchases: found.map((purchase) => ({
					tripId: purchase.tripId,
					boughtOn: purchase.boughtOn,
					shop: purchase.shop,
					amount: purchase.amount,
					price: purchase.price,
					cents: unitCents(purchase),
				})),
			}
		);
	}

	/**
	 * What an amount would cost at the last price, in cents. Null for a product never bought, or when nothing links the
	 * two units: three onions beside a price per kilogram.
	 */
	function costOf(product: PricedProduct, amount: Amount, lastPack: Pack = NO_PACK) {
		const found = purchasesOf(product);
		const last = found.at(0);

		if (!last || (!isCountSure(last) && amount.quantity > 1)) {
			return null;
		}

		const { unit, container } = last.amount;
		const isOtherContainer = amount.unit === 'piece' && unit === 'piece' && amount.container !== container;
		const sized = found.find((purchase) => purchase.amount.size !== null)?.amount;

		const pack: Pack = sized
			? { container: sized.container, size: sized.size, sizeUnit: sized.unit === 'piece' ? null : sized.unit }
			: lastPack;

		const quantity = isOtherContainer
			? null
			: (quantityInUnit(amount, unit, pack) ?? quantityInUnit(amount, unit, lastPack));

		return quantity === null ? null : (last.price / last.amount.quantity) * quantity;
	}

	/**
	 * Beside the purchase before in the same shop: elsewhere, the product did not rise, the shop is dearer.
	 */
	function riseOf(product: PricedProduct, tripId: string): PriceRise | null {
		const found = purchasesOf(product);
		const index = found.findIndex((purchase) => purchase.tripId === tripId);
		const purchase = found[index];

		if (index === -1 || purchase.shop === null) {
			return null;
		}

		const previous = found.slice(index + 1).find(({ shop }) => shopKey(shop) === shopKey(purchase.shop));

		if (!previous) {
			return null;
		}

		const cents = unitCents(purchase);
		const previousCents = unitCents(previous);
		const percent = percentAbove(cents, previousCents);

		return percent >= NOTICED_PERCENT ? { cents, previousCents, previousOn: previous.boughtOn, percent } : null;
	}

	/**
	 * Every product bought, with its whole purchases and those that can be compared, the last one first.
	 */
	function products() {
		const linkedByName = new Map(
			purchases.flatMap(({ ingredientId, name }) => (ingredientId === null ? [] : [[productKey(name), ingredientId]])),
		);

		const groups = Map.groupBy(
			purchases,
			({ ingredientId, name }) => ingredientId ?? linkedByName.get(productKey(name)) ?? productKey(name),
		);

		return [...groups.values()].map((bought) => ({ bought, compared: comparablePurchases(bought) }));
	}

	/**
	 * What the prices did from one year to the next, each product at its average price of the year.
	 */
	function yearOf(year: number): YearPrices {
		const known = products().map(({ bought, compared }) => ({
			name: bought[0].name,
			category: bought[0].category,
			paid: boughtIn(bought, year).reduce((sum, { price }) => sum + price, 0),
			unit: compared[0].amount.unit,
			container: compared[0].amount.container,
			current: averageOf(boughtIn(compared, year)),
			previous: averageOf(compared.filter(({ boughtOn }) => isComparedWith(year, boughtOn, today))),
		}));

		const changes = known.flatMap(({ current, previous, name, category, unit, container }) =>
			current && previous
				? [
						{
							name,
							category,
							unit,
							container,
							currency,
							cents: current.cents,
							previousCents: previous.cents,
							percent: percentAbove(current.cents, previous.cents),
							effect: current.price - (current.price * previous.cents) / current.cents,
						},
					]
				: [],
		);

		const byPercent = changes.toSorted((a, b) => b.percent - a.percent);

		return {
			effect: Math.round(changes.reduce((sum, { effect }) => sum + effect, 0)),
			comparedCount: changes.length,
			rises: byPercent.filter(({ percent }) => percent >= NOTICED_PERCENT).slice(0, SHOWN_CHANGES),
			falls: byPercent
				.filter(({ percent }) => percent <= -NOTICED_PERCENT)
				.toReversed()
				.slice(0, SHOWN_CHANGES),
			dearest: known
				.filter(({ paid }) => paid > 0)
				.toSorted((a, b) => b.paid - a.paid)
				.slice(0, SHOWN_PRODUCTS)
				.map(({ name, category, paid }) => ({ name, category, paid })),
		};
	}

	/**
	 * The last one visited first, each under the name it was last given.
	 */
	const shops = [...recentByShop.values()].flatMap(([{ shop }]) => shop ?? []);

	return { currency, shops, priceOf, historyOf, costOf, riseOf, yearOf };
}

export type PriceBook = ReturnType<typeof priceBook>;
