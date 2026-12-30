import { capitalize, productKey } from '#core/text';
import { amountOf, type Amount } from '#inventory/domain/amount';
import { validateExpiryDate } from '#inventory/domain/expiry';
import type { IngredientCategory, IngredientState } from '#inventory/domain/catalog';
import type { PantryProduct } from '#inventory/domain/pantry_product';
import type { RawReceipt } from '#inventory/domain/receipt_schema';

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
}

export interface Receipt {
	shop: string | null;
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

export const MONTHLY_RECEIPTS_PER_ACCOUNT = 60;

/**
 * A pack that counts nothing, such as a weight in a jar of unknown size, keeps its quantity alone.
 */
function readAmount({ quantity, unit, container, size }: RawReceipt['lines'][number]): Amount {
	const said = { quantity: quantity > 0 ? quantity : 1, unit };
	const packed = amountOf({ ...said, container, size: size && size > 0 ? size : null });

	return packed.ok ? packed.value : { ...said, container: null, size: null };
}

/**
 * The model never decides alone: a product it names must exist, a date to come is the one of today, and a total cut off
 * the picture is the sum of the lines.
 */
export function checkedReceipt(raw: RawReceipt, products: PantryProduct[], today: string): Receipt {
	const byName = Map.groupBy(products, ({ name }) => productKey(name));
	const sum = raw.lines.reduce((amount, { price }) => amount + Math.max(0, price), 0);
	const boughtOn = raw.boughtOn && validateExpiryDate(raw.boughtOn).ok && raw.boughtOn <= today ? raw.boughtOn : today;

	return {
		shop: raw.shop?.trim().slice(0, 60) || null,
		boughtOn,
		total: raw.total && raw.total > 0 ? raw.total : sum || null,
		lines: raw.lines.map((line) => {
			const namesakes = line.isFood ? (byName.get(productKey(line.product ?? line.name)) ?? []) : [];
			const product = namesakes.find(({ state }) => state === line.state) ?? namesakes[0];

			return {
				text: line.text,
				name: product?.name ?? capitalize((line.product ?? line.name).trim()).slice(0, 100),
				productId: product?.id ?? null,
				category: product?.category ?? line.category,
				state: product?.state ?? line.state,
				isFood: line.isFood,
				amount: readAmount(line),
				price: Math.max(0, line.price),
				isSure: line.isSure,
			};
		}),
	};
}
