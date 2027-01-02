import { daysUntil } from '#core/dates';
import { groupKey } from '#core/shop_group';
import { capitalize, normalizeText, productKey } from '#core/text';
import { amountOf, type Amount } from '#inventory/domain/amount';
import { stateOf } from '#inventory/domain/catalog';
import { validateExpiryDate } from '#inventory/domain/expiry';
import { itemsBoughtAs } from '#inventory/domain/pantry_product';
import type { IngredientCategory, IngredientState } from '#inventory/domain/catalog';
import type { PantryProduct } from '#inventory/domain/pantry_product';
import type { RawReceipt } from '#inventory/domain/receipt_schema';
import type { Shop } from '#inventory/domain/shop';

/**
 * A product stored before under the text of a line.
 */
export interface ProductChoice {
	name: string;
	productId: string | null;
	category: IngredientCategory;
	state: IngredientState;
	isFood: boolean;
}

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
	/**
	 * Only when the shop prints several products alike and nothing tells which one it is, the last one stored first.
	 */
	choices?: ProductChoice[];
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
	tripId: string;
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

interface BasketEntry {
	id: string;
	name: string;
	ingredientId: string | null;
	state: IngredientState;
}

/**
 * Two products under one text on a single receipt: the shop prints them alike. From one receipt to the next, it is a
 * member who corrected the line.
 */
function choicesAmong(stored: { tripId: string; choice: ProductChoice }[]) {
	const identityOf = ({ choice }: { choice: ProductChoice }) => choice.productId ?? productKey(choice.name);
	const trips = [...Map.groupBy(stored, ({ tripId }) => tripId).values()];
	const isAmbiguous = trips.some((lines) => new Set(lines.map(identityOf)).size > 1);

	return isAmbiguous ? [...Map.groupBy(stored, identityOf).values()].map(([{ choice }]) => choice) : [];
}

/**
 * As many products in the basket as lines: each line is one of them, and which one does not matter when the lines are
 * alike. Empty when a member has to say.
 */
function choicesTaken(lines: RawReceipt['lines'], choices: ProductChoice[], basket: BasketEntry[]) {
	const taken = choices.flatMap((choice) => {
		const [item] = itemsBoughtAs(basket, { ingredientId: choice.productId, name: choice.name });

		return item ? [{ choice, item }] : [];
	});

	const kinds = new Set(lines.map((line) => JSON.stringify([line.price, readAmount(line)])));

	const isAnotherItem = lines.some(
		({ basketItem }) =>
			basket.some(({ name }) => name === basketItem) && !taken.some(({ item }) => item.name === basketItem),
	);

	return taken.length === lines.length && kinds.size === 1 && !isAnotherItem ? taken : [];
}

/**
 * The model never decides alone: what a member stored under the same text wins over the name it gives, a product it names must
 * exist, and a date to come is the one of today. A text that stands for several products is settled by the basket, or
 * left to a member. The remembered lines come the last one first.
 */
export function checkedReceipt(
	raw: RawReceipt,
	{ products, basket, remembered }: { products: PantryProduct[]; basket: BasketEntry[]; remembered: RememberedLine[] },
	today: string,
): Receipt {
	const shop = raw.shop?.trim().slice(0, 60) || null;
	const storedByText = Map.groupBy(remembered, printedKey);
	const byName = Map.groupBy(products, ({ name }) => productKey(name));
	const sum = raw.lines.reduce((amount, { price }) => amount + Math.max(0, price), 0);
	const boughtOn = raw.boughtOn && validateExpiryDate(raw.boughtOn).ok && raw.boughtOn <= today ? raw.boughtOn : today;
	const currentBasket = isRecentPurchase(boughtOn, today) ? basket : [];

	const textOf = (line: RawReceipt['lines'][number]) => line.text.trim().slice(0, 200);

	const keyOf = (line: RawReceipt['lines'][number]) =>
		shop === null || textOf(line) === '' ? null : printedKey({ shop, text: textOf(line) });

	function filedProduct(
		{ name, ingredientId, ...read }: Omit<RememberedLine, 'tripId' | 'shop' | 'text'>,
		state: IngredientState,
	): ProductChoice {
		const namesakes = byName.get(productKey(name)) ?? [];

		const product =
			products.find(({ id }) => id === ingredientId) ??
			namesakes.find((namesake) => namesake.state === state) ??
			namesakes[0];

		const { category, isFood } = filedLine(read, product);

		return {
			name: product?.name ?? capitalize(name.trim()).slice(0, 100),
			productId: product?.id ?? null,
			category,
			state: stateOf(category, product?.state ?? state),
			isFood,
		};
	}

	const settledByText = new Map(
		[...Map.groupBy(raw.lines, keyOf)].map(([key, lines]) => {
			const stored = (key !== null && storedByText.get(key)) || [];

			const choices = choicesAmong(
				stored.map((line) => ({ tripId: line.tripId, choice: filedProduct(line, lines[0].state) })),
			);

			return [key, { known: stored.at(0), choices, taken: choicesTaken(lines, choices, currentBasket) }];
		}),
	);

	return {
		shop: shop === null ? null : { name: shop, town: raw.town?.trim().slice(0, 60) || null },
		boughtOn,
		total: raw.total && raw.total > 0 ? raw.total : sum || null,
		lines: raw.lines.map((line) => {
			const text = textOf(line);
			const read = { text, amount: readAmount(line), price: Math.max(0, line.price) };
			const { known, choices = [], taken = [] } = settledByText.get(keyOf(line)) ?? {};
			const settled = taken.shift();

			if (settled) {
				return { ...read, ...settled.choice, isSure: true, itemId: settled.item.id };
			}

			if (choices.length > 0) {
				return {
					...read,
					...choices[0],
					name: text.slice(0, 100),
					productId: null,
					isSure: false,
					itemId: null,
					choices,
				};
			}

			return {
				...read,
				...filedProduct(known ?? { ...line, name: line.product ?? line.name, ingredientId: null }, line.state),
				isSure: line.isSure || known !== undefined,
				itemId: basket.find(({ name }) => name === line.basketItem)?.id ?? null,
			};
		}),
	};
}
