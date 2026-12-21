import { createId } from '@paralleldrive/cuid2';
import { Entity } from '#core/domain/entity';
import { err, ok, type Result } from '#core/result';
import {
	convertQuantity,
	roundQuantity,
	type ExpiryKind,
	type IngredientCategory,
	type IngredientState,
	type IngredientUnit,
} from '#inventory/domain/catalog';
import { usualExpiryKind } from '#inventory/domain/common_products';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { Expiry } from '#inventory/domain/expiry';
import type { IngredientIdentifier } from '#inventory/domain/ingredient_identifier';

/**
 * A part of the stock bought together, sharing one expiry date or none.
 * Its quantity is in the unit of its ingredient.
 */
export interface IngredientBatchProperties {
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
	/**
	 * In the unit of the ingredient: a smaller quantity is a low stock, and
	 * zero never alerts.
	 */
	lowStockThreshold: number;
	/**
	 * What was bought last, the quantity the shopping list suggests.
	 */
	lastBatchQuantity: number | null;
	batches: IngredientBatchProperties[];
	createdAt: Date;
	updatedAt: Date;
}

/**
 * The quantity and the threshold are in the new unit, if there is one.
 */
type IngredientChanges = Partial<
	Pick<IngredientProperties, 'name' | 'unit' | 'category' | 'state' | 'lowStockThreshold'>
> & { quantity?: number };

/**
 * Without a kind, a new date takes the usual one of the product.
 */
interface BatchInput {
	quantity: number;
	expiresOn?: string | null;
	expiryKind?: ExpiryKind;
}

type BatchChanges = Partial<BatchInput>;

export interface IngredientNotFoundError {
	type: 'ingredient_not_found';
}

export interface BatchNotFoundError {
	type: 'batch_not_found';
}

/**
 * Below this, what is left of a batch is dust: three thirds, each rounded,
 * leave a millionth.
 */
const DUST_QUANTITY = 1e-5;

/**
 * A zero threshold never triggers.
 */
export function isLowStock(quantity: number, lowStockThreshold: number) {
	return roundQuantity(quantity) < roundQuantity(lowStockThreshold);
}

/**
 * First expired, first out: dated batches by date, undated ones last, the
 * oldest first among equals.
 */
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

	get lastBatchQuantity() {
		return this.props.lastBatchQuantity;
	}

	/**
	 * In consumption order.
	 */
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

	/**
	 * Whether going from `before` to this stock emptied the shelf or crossed
	 * the low stock threshold. Staying low, or restocking, never counts.
	 */
	ranOutSince(before: Ingredient) {
		const previous = before.with({ unit: this.unit }, this.updatedAt).quantity;
		const wasEnough = previous > 0 && !isLowStock(previous, this.lowStockThreshold);
		const isLow = isLowStock(this.quantity, this.lowStockThreshold);

		return this.quantity < previous && (this.quantity === 0 || (wasEnough && isLow));
	}

	/**
	 * A new entity carrying the changes: the stored one stays untouched
	 * until the repository persists the result. A new unit converts what is
	 * counted in the former one, and keeps the numbers when it measures
	 * something else. Grams counted again in packets are shared out between
	 * the batches, so each keeps its date, and tell what the threshold and the
	 * last purchase are worth; without a new count, that purchase is forgotten.
	 */
	with({ quantity, ...changes }: IngredientChanges, at: Date) {
		const { unit, lowStockThreshold, lastBatchQuantity } = this.props;
		const newUnit = changes.unit ?? unit;
		const isComparable = convertQuantity(1, unit, newUnit) !== null;
		const isCountedAgain = !isComparable && Boolean(quantity) && this.quantity > 0;
		const share = isCountedAgain && quantity ? quantity / this.quantity : 1;
		const isKnown = isComparable || isCountedAgain;
		const convert = (value: number) => convertQuantity(value, unit, newUnit) ?? value * share;

		const changed = this.#withBatches(
			this.props.batches.map((batch) => ({ ...batch, quantity: convert(batch.quantity) })),
			at,
			{
				lowStockThreshold: roundQuantity(convert(lowStockThreshold)),
				lastBatchQuantity: isKnown && lastBatchQuantity ? roundQuantity(convert(lastBatchQuantity)) : null,
				...changes,
			},
		);

		return quantity === undefined ? changed : changed.adjustedBy(quantity - changed.quantity, at);
	}

	/**
	 * Quantities never go below zero: consuming more than the stock
	 * leaves an empty shelf, not a debt. What is taken comes out of the
	 * batches that expire first; what is added joins the latest batch.
	 */
	adjustedBy(delta: number, at: Date) {
		return delta < 0 ? this.#consumed(-delta, at) : this.#restocked(delta, at);
	}

	/**
	 * A batch with the same expiry as an existing one joins it, and makes it
	 * the latest.
	 */
	withBatch(input: BatchInput, at: Date) {
		const expiry = this.#expiryOf(input, null);
		const twin = this.props.batches.find((batch) => sameExpiry(batch.expiry, expiry));

		const batches = twin
			? this.props.batches.map((batch) =>
					batch === twin ? { ...batch, quantity: batch.quantity + input.quantity, createdAt: at } : batch,
				)
			: [...this.props.batches, { id: createId(), quantity: input.quantity, expiry, createdAt: at }];

		return this.#withBatches(batches, at, { lastBatchQuantity: roundQuantity(input.quantity) });
	}

	withBatchChanges(batchId: string, changes: BatchChanges, at: Date): Result<Ingredient, BatchNotFoundError> {
		const target = this.props.batches.find((batch) => batch.id === batchId);

		if (!target) {
			return err({ type: 'batch_not_found' });
		}

		const changed = {
			...target,
			quantity: changes.quantity ?? target.quantity,
			expiry: this.#expiryOf(changes, target.expiry),
		};

		return ok(
			this.#withBatches(
				this.props.batches.map((batch) => (batch === target ? changed : batch)),
				at,
			),
		);
	}

	withoutBatch(batchId: string, at: Date): Result<Ingredient, BatchNotFoundError> {
		if (!this.props.batches.some((batch) => batch.id === batchId)) {
			return err({ type: 'batch_not_found' });
		}

		return ok(
			this.#withBatches(
				this.props.batches.filter((batch) => batch.id !== batchId),
				at,
			),
		);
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

		const latest = this.props.batches.reduce<IngredientBatchProperties | null>(
			(newest, batch) => (newest && newest.createdAt >= batch.createdAt ? newest : batch),
			null,
		);

		if (!latest) {
			return this.#withBatches([{ id: createId(), quantity: amount, expiry: null, createdAt: at }], at);
		}

		return this.#withBatches(
			this.props.batches.map((batch) => (batch === latest ? { ...batch, quantity: batch.quantity + amount } : batch)),
			at,
		);
	}

	#expiryOf(changes: BatchChanges, current: Expiry | null): Expiry | null {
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
	 * Every change of the stock goes through here, which rounds it: a batch
	 * rounded to nothing is gone.
	 */
	#withBatches(batches: IngredientBatchProperties[], at: Date, changes: Partial<IngredientProperties> = {}) {
		const rounded = batches.map((batch) => ({ ...batch, quantity: roundQuantity(batch.quantity) }));

		return new Ingredient({
			...this.props,
			...changes,
			batches: rounded.filter((batch) => batch.quantity > 0),
			updatedAt: at,
		});
	}
}
