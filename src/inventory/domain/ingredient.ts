import { createId } from '@paralleldrive/cuid2';
import { Entity } from '#core/domain/entity';
import { roundQuantity, totalAmount } from '#core/quantity';
import { err, ok, type Result } from '#core/result';
import {
	amountOf,
	changedAmount,
	type Amount,
	type AmountInput,
	type InvalidPackError,
} from '#inventory/domain/amount';
import { canExpire, parseContainer, stateOf } from '#inventory/domain/catalog';
import { usualExpiryKind, type Expiry } from '#inventory/domain/expiry';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type {
	Container,
	ExpiryKind,
	IngredientCategory,
	IngredientState,
	IngredientUnit,
} from '#inventory/domain/catalog';
import type { IngredientIdentifier } from '#inventory/domain/ingredient_identifier';

/**
 * What a purchase comes in. The size of three packets counted in pieces is known too, once somebody gives it.
 */
export interface Pack {
	container: Container | null;
	size: number | null;
	sizeUnit: 'g' | 'mL' | null;
}

interface PackRecord {
	container: string | null;
	size: number | null;
	size_unit: string | null;
}

/**
 * The quantity is in the unit of the ingredient, whatever the pack.
 */
export interface IngredientBatchProperties extends Pack {
	id: string;
	quantity: number;
	expiry: Expiry | null;
	createdAt: Date;
}

interface IngredientProperties {
	id: IngredientIdentifier;
	householdId: HouseholdIdentifier;
	name: string;
	unit: IngredientUnit;
	category: IngredientCategory;
	state: IngredientState;
	lowStockThreshold: number;
	lastPack: Pack;
	batches: IngredientBatchProperties[];
	createdAt: Date;
	updatedAt: Date;
}

type IngredientChanges = Partial<
	Pick<IngredientProperties, 'name' | 'unit' | 'category' | 'state' | 'lowStockThreshold'>
> & { quantity?: number };

interface ExpiryInput {
	expiresOn?: string | null;
	expiryKind?: ExpiryKind;
}

type BatchInput = AmountInput & ExpiryInput;

type BatchChanges = Partial<BatchInput>;

/**
 * What left a batch, with what `RestoreIngredientBatch` needs to put it back.
 */
export interface RemovedBatch extends Amount {
	expiry: Expiry | null;
}

/**
 * A batch before it is counted in the unit its ingredient ends up with.
 */
type CountedBatch = IngredientBatchProperties & { unit: IngredientUnit };

export interface IngredientNotFoundError {
	type: 'ingredient_not_found';
}

export interface BatchNotFoundError {
	type: 'batch_not_found';
}

/**
 * Three onions beside 500 g of onions: nothing tells what they weigh together.
 */
export interface IncompatibleUnitError {
	type: 'incompatible_unit';
}

function isSizeUnit(unit: string): unit is 'g' | 'mL' {
	return unit === 'g' || unit === 'mL';
}

export function parsePack({ container, size, size_unit: sizeUnit }: PackRecord): Pack {
	if (sizeUnit !== null && !isSizeUnit(sizeUnit)) {
		throw new Error(`Invalid size unit persisted: ${sizeUnit}`);
	}

	return { container: parseContainer(container), size, sizeUnit };
}

export const NO_PACK: Pack = { container: null, size: null, sizeUnit: null };

/**
 * Three thirds, each rounded, leave a millionth: below this, what is left of a batch is dust.
 */
const DUST_QUANTITY = 1e-5;

/**
 * A zero threshold never alerts.
 */
export function isLowStock(quantity: number, lowStockThreshold: number) {
	return roundQuantity(quantity) < roundQuantity(lowStockThreshold);
}

function latestOf(batches: IngredientBatchProperties[]) {
	return batches.reduce<IngredientBatchProperties | null>(
		(latest, batch) => (latest && latest.createdAt > batch.createdAt ? latest : batch),
		null,
	);
}

function byExpiry(a: IngredientBatchProperties, b: IngredientBatchProperties) {
	if (a.expiry?.on !== b.expiry?.on) {
		if (!a.expiry) {
			return 1;
		}

		if (!b.expiry) {
			return -1;
		}

		return a.expiry.on < b.expiry.on ? -1 : 1;
	}

	return a.createdAt.getTime() - b.createdAt.getTime();
}

function sameExpiry(a: Expiry | null, b: Expiry | null) {
	return a?.on === b?.on && a?.kind === b?.kind;
}

function isSamePack(a: Pack, b: Pack) {
	return a.container === b.container && a.size === b.size && a.sizeUnit === b.sizeUnit;
}

/**
 * Null when nothing links the two units: only the size of a pack tells what a piece weighs.
 */
function expressed(quantity: number, from: IngredientUnit, to: IngredientUnit, { size, sizeUnit }: Pack) {
	if (from === to) {
		return quantity;
	}

	if (size !== null && from === 'piece' && to === sizeUnit) {
		return quantity * size;
	}

	return size !== null && from === sizeUnit && to === 'piece' ? quantity / size : null;
}

function packOf({ unit, container, size }: Amount): Pack {
	return { container, size, sizeUnit: size === null || unit === 'piece' ? null : unit };
}

/**
 * What a batch holds in its own terms: 1 kg for a packet of 1 kg, even in an ingredient counted in pieces.
 */
export function batchAmount(batch: Pack & { quantity: number }, unit: IngredientUnit): Amount {
	const { container, size, sizeUnit } = batch;
	const ownUnit = sizeUnit ?? unit;
	const quantity = expressed(batch.quantity, unit, ownUnit, batch) ?? batch.quantity;

	return { quantity: roundQuantity(quantity), unit: ownUnit, container, size };
}

/**
 * What a stock counted in pieces comes in, or came in last once it is gone: null as soon as two batches differ.
 */
export function stockContainer(unit: IngredientUnit, batches: Pack[], lastPack: Pack) {
	const [first = lastPack, ...others] = batches;

	return unit === 'piece' && others.every(({ container }) => container === first.container) ? first.container : null;
}

/**
 * An amount in the unit of a product, or null when nothing links them: 3 carrots say nothing of what they weigh. A
 * packet of the product weighs what the last one did.
 */
export function quantityInUnit({ quantity, unit, container, size }: Amount, stockUnit: IngredientUnit, lastPack: Pack) {
	const own = packOf({ quantity, unit, container, size });
	const isLikeLastPack = unit !== 'piece' || (container !== null && container === lastPack.container);
	const converted = expressed(quantity, unit, stockUnit, own.size === null && isLikeLastPack ? lastPack : own);

	return converted === null ? null : roundQuantity(converted);
}

/**
 * Nobody buys half a jar nor half an onion. What is sold loose, or cannot be counted in packs of the usual amount, is
 * bought as it is.
 */
export function wholePacks(amount: Amount, usual: Amount): Amount {
	const wholeCount = (quantity: number, size: number) => Math.max(1, Math.ceil((quantity - DUST_QUANTITY) / size));
	const packed = usual.size === null ? null : quantityInUnit(amount, usual.unit, packOf(usual));

	if (usual.size !== null && packed !== null) {
		return { ...usual, quantity: roundQuantity(wholeCount(packed, usual.size) * usual.size) };
	}

	return amount.unit === 'piece' ? { ...amount, quantity: wholeCount(amount.quantity, 1) } : amount;
}

/**
 * What is left to buy in whole packs, or null when nothing is, or nothing tells: the weight of something loose never
 * falls right, and a box says nothing of the eggs it holds.
 */
export function packsLeft(wanted: Amount, bought: Amount): Amount | null {
	const isCounted = wanted.unit === 'piece' || wanted.size !== null;
	const isOtherPack = wanted.unit === 'piece' && bought.unit === 'piece' && wanted.container !== bought.container;
	const quantity = isCounted && !isOtherPack ? quantityInUnit(bought, wanted.unit, packOf(wanted)) : null;

	if (quantity === null) {
		return null;
	}

	const packSize = wanted.size ?? 1;
	const packs = Math.floor(roundQuantity((wanted.quantity - quantity) / packSize));

	return packs > 0 ? { ...wanted, quantity: roundQuantity(packs * packSize) } : null;
}

/**
 * What brings a low stock back to its threshold, in whole packs of what was bought last.
 */
export function shortageOf({
	quantity,
	unit,
	lowStockThreshold,
	lastPack,
}: Pick<Ingredient, 'quantity' | 'unit' | 'lowStockThreshold' | 'lastPack'>): Amount | null {
	if (!isLowStock(quantity, lowStockThreshold)) {
		return null;
	}

	const missing = roundQuantity(lowStockThreshold - quantity);
	const container = unit === 'piece' ? lastPack.container : null;

	return wholePacks({ quantity: missing, unit, container, size: null }, usualAmount(unit, lastPack));
}

/**
 * One of what was bought last.
 */
export function usualAmount(unit: IngredientUnit, lastPack: Pack): Amount {
	return batchAmount({ ...lastPack, quantity: unit === 'piece' ? 1 : (lastPack.size ?? 500) }, unit);
}

export class Ingredient extends Entity<IngredientProperties> {
	get id() {
		return this.getIdentifier().toString();
	}

	get householdId() {
		return this.props.householdId;
	}

	get name() {
		return this.props.name;
	}

	get quantity() {
		return roundQuantity(this.props.batches.reduce((total, batch) => total + batch.quantity, 0));
	}

	get unit() {
		return this.props.unit;
	}

	get category() {
		return this.props.category;
	}

	get state() {
		return this.props.state;
	}

	get lowStockThreshold() {
		return this.props.lowStockThreshold;
	}

	get lastPack() {
		return this.props.lastPack;
	}

	get batches() {
		return this.props.batches.toSorted(byExpiry);
	}

	get createdAt() {
		return this.props.createdAt;
	}

	get updatedAt() {
		return this.props.updatedAt;
	}

	static create(properties: IngredientProperties) {
		return new Ingredient(properties);
	}

	get isLow() {
		return isLowStock(this.quantity, this.lowStockThreshold);
	}

	/**
	 * Staying low, or restocking, never counts.
	 */
	ranOutSince(before: Ingredient) {
		const previous = this.#quantityOf(before);
		const wasEnough = previous > 0 && !isLowStock(previous, this.lowStockThreshold);

		return this.changeSince(before) < 0 && (this.quantity === 0 || (wasEnough && this.isLow));
	}

	/**
	 * In the unit of the ingredient, negative when the stock went down.
	 */
	changeSince(before: Ingredient) {
		return roundQuantity(this.quantity - this.#quantityOf(before));
	}

	/**
	 * A new unit converts the quantities whose pack says its size, and keeps the other numbers. A new count is shared out
	 * between the batches, so each keeps its date.
	 */
	with({ quantity, ...changes }: IngredientChanges, at: Date) {
		const { unit, lowStockThreshold, lastPack, batches } = this.props;
		const newUnit = changes.unit ?? unit;
		const isComparable = batches.every((batch) => expressed(batch.quantity, unit, newUnit, batch) !== null);
		const share = !isComparable && quantity && this.quantity > 0 ? quantity / this.quantity : 1;

		if (newUnit === unit) {
			const changed = this.#withBatches(batches, at, changes);

			return quantity === undefined ? changed : changed.adjustedBy(quantity - changed.quantity, at);
		}

		const recounted = batches.map((batch) => {
			const pack = isComparable ? batch : NO_PACK;

			return { ...batch, ...pack, quantity: expressed(batch.quantity, unit, newUnit, pack) ?? batch.quantity * share };
		});

		const reference = this.#sizedPack(batches);

		const changed = this.#withBatches(recounted, at, {
			lowStockThreshold: roundQuantity(
				expressed(lowStockThreshold, unit, newUnit, reference) ?? lowStockThreshold * share,
			),
			lastPack: lastPack.size === null ? NO_PACK : lastPack,
			...changes,
		});

		return quantity === undefined ? changed : changed.adjustedBy(quantity - changed.quantity, at);
	}

	/**
	 * Consuming more than the stock leaves an empty shelf, not a debt. What is taken comes out of the batches that expire
	 * first.
	 */
	adjustedBy(delta: number, at: Date) {
		return delta < 0 ? this.#consumed(-delta, at) : this.#restocked(delta, at);
	}

	/**
	 * A batch with the same expiry and the same pack as an existing one joins it, and makes it the latest.
	 */
	withBatch(input: BatchInput, at: Date): Result<Ingredient, InvalidPackError | IncompatibleUnitError> {
		const amount = amountOf(input);

		if (!amount.ok) {
			return amount;
		}

		const added = {
			id: createId(),
			quantity: amount.value.quantity,
			unit: amount.value.unit,
			...packOf(amount.value),
			expiry: this.#expiryOf(input, null),
			createdAt: at,
		};

		const counted = this.#countedTogether([...this.#countedBatches(), added], at);

		if (!counted.ok) {
			return counted;
		}

		const { batches } = counted.value.props;
		const stored = batches.find(({ id }) => id === added.id) ?? added;

		const twin = batches.find(
			(batch) => batch !== stored && sameExpiry(batch.expiry, stored.expiry) && isSamePack(batch, stored),
		);

		return ok(
			counted.value.#withBatches(
				twin
					? batches.flatMap((batch) => {
							if (batch === stored) {
								return [];
							}

							return batch === twin ? { ...batch, quantity: batch.quantity + stored.quantity, createdAt: at } : batch;
						})
					: batches,
				at,
			),
		);
	}

	withBatchChanges(
		batchId: string,
		{ expiresOn, expiryKind, ...changes }: BatchChanges,
		at: Date,
	): Result<Ingredient, BatchNotFoundError | InvalidPackError | IncompatibleUnitError> {
		const target = this.props.batches.find((batch) => batch.id === batchId);

		if (!target) {
			return err({ type: 'batch_not_found' });
		}

		const amount = changedAmount(batchAmount(target, this.unit), changes);

		if (!amount.ok) {
			return amount;
		}

		return this.#countedTogether(
			this.#countedBatches().map((batch) =>
				batch.id === batchId
					? {
							...batch,
							quantity: amount.value.quantity,
							unit: amount.value.unit,
							...packOf(amount.value),
							expiry: this.#expiryOf({ expiresOn, expiryKind }, target.expiry),
						}
					: batch,
			),
			at,
		);
	}

	/**
	 * In the unit of the batch itself. Taking more than it holds empties it.
	 */
	withBatchAdjusted(
		batchId: string,
		delta: number,
		at: Date,
	): Result<
		{ ingredient: Ingredient; taken: RemovedBatch },
		BatchNotFoundError | InvalidPackError | IncompatibleUnitError
	> {
		const target = this.props.batches.find((batch) => batch.id === batchId);

		if (!target) {
			return err({ type: 'batch_not_found' });
		}

		const amount = batchAmount(target, this.unit);
		const quantity = roundQuantity(Math.max(0, amount.quantity + delta));

		const adjusted =
			quantity === 0 ? ok(this.#withoutBatch(target, at)) : this.withBatchChanges(batchId, { quantity }, at);

		if (!adjusted.ok) {
			return adjusted;
		}

		return ok({
			ingredient: adjusted.value,
			taken: { ...amount, quantity: roundQuantity(Math.max(0, amount.quantity - quantity)), expiry: target.expiry },
		});
	}

	withoutBatch(
		batchId: string,
		at: Date,
	): Result<{ ingredient: Ingredient; removed: RemovedBatch }, BatchNotFoundError> {
		const removed = this.props.batches.find((batch) => batch.id === batchId);

		if (!removed) {
			return err({ type: 'batch_not_found' });
		}

		return ok({
			ingredient: this.#withoutBatch(removed, at),
			removed: { ...batchAmount(removed, this.unit), expiry: removed.expiry },
		});
	}

	#quantityOf(before: Ingredient) {
		return before.with({ unit: this.unit }, this.updatedAt).quantity;
	}

	#withoutBatch(removed: IngredientBatchProperties, at: Date) {
		return this.#withBatches(
			this.props.batches.filter((batch) => batch !== removed),
			at,
		);
	}

	#countedBatches(): CountedBatch[] {
		return this.props.batches.map((batch) => ({ ...batch, unit: this.unit }));
	}

	/**
	 * An empty shelf follows what arrives.
	 */
	#countedTogether(counted: CountedBatch[], at: Date): Result<Ingredient, IncompatibleUnitError> {
		const total = totalAmount(counted.map((batch) => batchAmount(batch, batch.unit)));

		if (!total) {
			return err({ type: 'incompatible_unit' });
		}

		const newUnit = total.unit;

		const batches = counted.map(({ unit, ...batch }) => ({
			...batch,
			quantity: expressed(batch.quantity, unit, newUnit, batch) ?? batch.quantity,
		}));

		if (newUnit === this.unit) {
			return ok(this.#withBatches(batches, at));
		}

		const threshold = expressed(this.lowStockThreshold, this.unit, newUnit, this.#sizedPack(batches));

		return ok(
			this.#withBatches(batches, at, {
				unit: newUnit,
				lowStockThreshold: roundQuantity(threshold ?? 0),
			}),
		);
	}

	#sizedPack(batches: Pack[]): Pack {
		return batches.findLast(({ size }) => size !== null) ?? this.props.lastPack;
	}

	#consumed(amount: number, at: Date) {
		let left = amount;
		const batches: IngredientBatchProperties[] = [];

		for (const batch of this.batches) {
			const taken = Math.min(left, batch.quantity);
			left -= taken;

			if (batch.quantity - taken > DUST_QUANTITY) {
				batches.push({ ...batch, quantity: batch.quantity - taken });
			}
		}

		return this.#withBatches(batches, at);
	}

	#restocked(amount: number, at: Date) {
		if (amount === 0) {
			return this.#withBatches(this.props.batches, at);
		}

		const latest = latestOf(this.props.batches);

		if (!latest) {
			return this.#withBatches(
				[{ id: createId(), quantity: amount, ...this.props.lastPack, expiry: null, createdAt: at }],
				at,
			);
		}

		return this.#withBatches(
			this.props.batches.map((batch) => (batch === latest ? { ...batch, quantity: batch.quantity + amount } : batch)),
			at,
		);
	}

	#expiryOf(changes: ExpiryInput, current: Expiry | null): Expiry | null {
		if (!canExpire(this.props.category)) {
			return current;
		}

		if (changes.expiresOn === null) {
			return null;
		}

		const kind = changes.expiryKind ?? current?.kind ?? usualExpiryKind(this.props);

		if (changes.expiresOn !== undefined) {
			return { on: changes.expiresOn, kind };
		}

		return current && { on: current.on, kind };
	}

	/**
	 * What is bought next comes in the pack of the latest batch, and an empty shelf remembers the one it had.
	 */
	#withBatches(batches: IngredientBatchProperties[], at: Date, changes: Partial<IngredientProperties> = {}) {
		const properties = { ...this.props, ...changes };
		const formerState = canExpire(this.props.category) ? this.props.state : undefined;
		const rounded = batches.map((batch) => ({ ...batch, quantity: roundQuantity(batch.quantity) }));
		const stocked = rounded.filter((batch) => batch.quantity > 0);
		const { container, size, sizeUnit } = latestOf(stocked) ?? properties.lastPack;

		return new Ingredient({
			...properties,
			state: stateOf(properties.category, changes.state ?? formerState),
			lastPack: { container, size, sizeUnit },
			batches: stocked,
			updatedAt: at,
		});
	}
}
