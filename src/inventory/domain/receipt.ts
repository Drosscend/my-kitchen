import { daysUntil } from '#core/dates';
import { groupKey } from '#core/shop_group';
import { capitalize, normalizeText, productKey } from '#core/text';
import { amountOf, type Amount } from '#inventory/domain/amount';
import { stateOf } from '#inventory/domain/catalog';
import { validateExpiryDate } from '#inventory/domain/expiry';
import type { IngredientCategory, IngredientState } from '#inventory/domain/catalog';
import type { PantryProduct } from '#inventory/domain/pantry_product';
import type { RawReceipt } from '#inventory/domain/receipt_schema';
import type { Shop } from '#inventory/domain/shop';

export interface ReceiptLine {
	/**
	 * As printed, for the member who checks it.
	 */
	text: string;
	name: string;
	productId: string | null;
	category: IngredientCategory;
	state: IngredientState;
	isFood: boolean;
	amount: Amount;
	price: number;
	isSure: boolean;
	/**
	 * The item of the basket the model recognized, under another name or not.
	 */
	itemId: string | null;
}

export interface Receipt {
	shop: Shop | null;
	boughtOn: string;
	total: number | null;
	lines: ReceiptLine[];
}

/**
 * The photo shows no receipt, or none of its lines can be read.
 */
export interface ReceiptUnreadableError {
	type: 'receipt_unreadable';
}

/**
 * The credit of the month is spent, or the service does not answer.
 */
export interface ReceiptReaderUnavailableError {
	type: 'receipt_reader_unavailable';
}

export interface ReceiptQuotaReachedError {
	type: 'receipt_quota_reached';
	limit: number;
}

/**
 * To come, or of a year that is a slip.
 */
export interface InvalidPurchaseDateError {
	type: 'invalid_purchase_date';
}

/**
 * A trip already has this shop, this day and this total: the same receipt would count twice.
 */
export interface ReceiptAlreadyStoredError {
	type: 'receipt_already_stored';
}

export interface ReceiptNotFoundError {
	type: 'receipt_not_found';
}

/**
 * A line stored before, as the member who checked it left it.
 */
export interface RememberedLine {
	shop: string;
	text: string;
	ingredientId: string | null;
	name: string;
	category: IngredientCategory;
	isFood: boolean;
}

export const MONTHLY_RECEIPTS_PER_ACCOUNT = 60;

const RECENT_PURCHASE_DAYS = 3;

/**
 * An older purchase was put away long ago: it only joins the history, unless a member says otherwise.
 */
export function isRecentPurchase(boughtOn: string, today: string) {
	return daysUntil(today, boughtOn) <= RECENT_PURCHASE_DAYS;
}

/**
 * A pack that counts nothing, such as a weight in a jar of unknown size, keeps its quantity alone.
 */
function readAmount({ quantity, unit, container, size }: RawReceipt['lines'][number]): Amount {
	const said = { quantity: quantity > 0 ? quantity : 1, unit };
	const packed = amountOf({ ...said, container, size: size && size > 0 ? size : null });

	return packed.ok ? packed.value : { ...said, container: null, size: null };
}

function printedKey({ shop, text }: Pick<RememberedLine, 'shop' | 'text'>) {
	return `${groupKey(shop)}, ${normalizeText(text)}`;
}

/**
 * What is no food is a household product, and the other way round: the total of the food depends on it. A product of the
 * pantry keeps its category.
 */
export function filedLine(
	line: Pick<ReceiptLine, 'category' | 'isFood'>,
	product?: Pick<PantryProduct, 'category'>,
): Pick<ReceiptLine, 'category' | 'isFood'> {
	const category = product?.category ?? (line.isFood ? line.category : 'household');

	return { category, isFood: line.isFood && category !== 'household' };
}

/**
 * The model never decides alone: what a member stored under the same text wins over the name it gives, a product it names must
 * exist, and a date to come is the one of today. The remembered lines come the last one first.
 */
export function checkedReceipt(
	raw: RawReceipt,
	{
		products,
		basket,
		remembered,
	}: { products: PantryProduct[]; basket: { id: string; name: string }[]; remembered: RememberedLine[] },
	today: string,
): Receipt {
	const shop = raw.shop?.trim().slice(0, 60) || null;
	const byText = new Map(remembered.toReversed().map((line) => [printedKey(line), line]));
	const byName = Map.groupBy(products, ({ name }) => productKey(name));
	const sum = raw.lines.reduce((amount, { price }) => amount + Math.max(0, price), 0);
	const boughtOn = raw.boughtOn && validateExpiryDate(raw.boughtOn).ok && raw.boughtOn <= today ? raw.boughtOn : today;

	return {
		shop: shop === null ? null : { name: shop, town: raw.town?.trim().slice(0, 60) || null },
		boughtOn,
		total: raw.total && raw.total > 0 ? raw.total : sum || null,
		lines: raw.lines.map((line) => {
			const text = line.text.trim().slice(0, 200);
			const known = shop === null || text === '' ? undefined : byText.get(printedKey({ shop, text }));
			const { name, ...read } = known ?? { ...line, name: line.product ?? line.name };
			const namesakes = byName.get(productKey(name)) ?? [];

			const product =
				products.find(({ id }) => id === known?.ingredientId) ??
				namesakes.find(({ state }) => state === line.state) ??
				namesakes[0];

			const { category, isFood } = filedLine(read, product);

			return {
				text,
				name: product?.name ?? capitalize(name.trim()).slice(0, 100),
				productId: product?.id ?? null,
				category,
				state: stateOf(category, product?.state ?? line.state),
				isFood,
				amount: readAmount(line),
				price: Math.max(0, line.price),
				isSure: line.isSure || known !== undefined,
				itemId: basket.find(({ name: listedName }) => listedName === line.basketItem)?.id ?? null,
			};
		}),
	};
}
