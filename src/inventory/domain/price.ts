import { normalizeText, productKey } from '#core/text';
import { addAmounts, type Amount } from '#inventory/domain/amount';
import { NO_PACK, quantityInUnit, type Pack } from '#inventory/domain/ingredient';
import type { Container, IngredientUnit } from '#inventory/domain/catalog';
import type { Currency } from '#inventory/domain/spending';

export interface PricedPurchase {
	tripId: string;
	boughtOn: string;
	shop: string | null;
	ingredientId: string | null;
	name: string;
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
	 * The last price of each shop, the cheapest first.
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
const NOTICED_RISE_PERCENT = 10;

export interface PriceRise {
	cents: number;
	previousCents: number;
	previousOn: string;
	percent: number;
}

/**
 * The prices of a household, its purchases coming the last one first.
 */
export function priceBook(purchases: PricedPurchase[], currency: Currency) {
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
				shops: pricesByShop(found),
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
		const purchase = found.at(index);

		if (index === -1 || !purchase || purchase.shop === null) {
			return null;
		}

		const previous = found.slice(index + 1).find(({ shop }) => shopKey(shop) === shopKey(purchase.shop));

		if (!previous) {
			return null;
		}

		const cents = unitCents(purchase);
		const previousCents = unitCents(previous);
		const percent = previousCents > 0 ? Math.round(((cents - previousCents) / previousCents) * 100) : 0;

		return percent >= NOTICED_RISE_PERCENT ? { cents, previousCents, previousOn: previous.boughtOn, percent } : null;
	}

	return { currency, priceOf, historyOf, costOf, riseOf };
}

export type PriceBook = ReturnType<typeof priceBook>;
