import { roundQuantity } from '#core/quantity';
import { err, ok, type Result } from '#core/result';
import { parseContainer, parseUnit, type Container, type IngredientUnit } from '#inventory/domain/catalog';

/**
 * Two jars of 420 g are 840 g, in a jar, of size 420. Without a size, three packets are 3 pieces in a packet.
 */
export interface Amount {
	quantity: number;
	unit: IngredientUnit;
	container: Container | null;
	size: number | null;
}

export type AmountInput = Pick<Amount, 'quantity' | 'unit'> & Partial<Pick<Amount, 'container' | 'size'>>;

/**
 * A size without a container, or a container that nothing counts: pieces for one without a size, grams or millilitres
 * for the others.
 */
export interface InvalidPackError {
	type: 'invalid_pack';
}

export function amountOf({
	quantity,
	unit,
	container = null,
	size = null,
}: AmountInput): Result<Amount, InvalidPackError> {
	const isCounted = container === null ? size === null : (size === null) === (unit === 'piece');

	return isCounted ? ok({ quantity: roundQuantity(quantity), unit, container, size }) : err({ type: 'invalid_pack' });
}

/**
 * What is given replaces what was there. A new quantity alone keeps the container; a new unit or a new container starts
 * without the former size.
 */
export function changedAmount(current: Amount, changes: Partial<Amount>): Result<Amount, InvalidPackError> {
	const { quantity = current.quantity, unit = current.unit } = changes;
	const { container = unit === current.unit ? current.container : null } = changes;
	const { size = container === current.container && unit === current.unit ? current.size : null } = changes;

	return amountOf({ quantity, unit, container, size });
}

/**
 * Three onions and 200 g of onions do not add up: the first amount stays.
 */
export function addAmounts(first?: Amount, second?: Amount): Amount | undefined {
	if (!first || !second || first.unit !== second.unit) {
		return first ?? second;
	}

	const isSamePack = first.container === second.container && first.size === second.size;

	return {
		quantity: roundQuantity(first.quantity + second.quantity),
		unit: first.unit,
		container: isSamePack ? first.container : null,
		size: isSamePack ? first.size : null,
	};
}

interface AmountRecord {
	quantity: number | null;
	unit: string | null;
	container: string | null;
	size: number | null;
}

export function parseAmount({ quantity, unit, container, size }: AmountRecord): Amount | null {
	return quantity === null || unit === null
		? null
		: { quantity, unit: parseUnit(unit), container: parseContainer(container), size };
}

interface TakenRecord {
	taken_quantity: number | null;
	taken_unit: string | null;
	taken_container: string | null;
	taken_size: number | null;
}

export function parseTakenAmount(record: TakenRecord) {
	return parseAmount({
		quantity: record.taken_quantity,
		unit: record.taken_unit,
		container: record.taken_container,
		size: record.taken_size,
	});
}

interface NeededRecord {
	needed_quantity: number | null;
	needed_unit: string | null;
	needed_container: string | null;
}

export function parseNeededAmount(record: NeededRecord) {
	return parseAmount({
		quantity: record.needed_quantity,
		unit: record.needed_unit,
		container: record.needed_container,
		size: null,
	});
}
