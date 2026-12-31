/**
 * To the milligram of a kilogram: 0.7 minus 0.4 is 0.3, not 0.29999999999999993.
 */
export function roundQuantity(quantity: number) {
	return Math.round(quantity * 1e6) / 1e6;
}

export interface PackedQuantity {
	quantity: number;
	unit: string;
	container: string | null;
	size: number | null;
}

/**
 * The number of containers, or null for an amount that does not fill a whole number of them, such as an opened jar.
 */
export function containerCount({ quantity, container, size }: Omit<PackedQuantity, 'unit'>) {
	if (container === null) {
		return null;
	}

	const count = roundQuantity(quantity / (size ?? 1));

	return size === null || Number.isInteger(count) ? count : null;
}

/**
 * Where the shelves say 75 cl rather than 750 ml.
 */
const CENTILITRE_LOCALES = new Set(['fr', 'es', 'it', 'nl']);

/**
 * The unit people read a quantity in, and how many stored ones it holds.
 */
export function readableUnit(quantity: number, unit: string, locale: string) {
	if (unit === 'g' && quantity >= 1000) {
		return { unit: 'kg', scale: 1000 };
	}

	if (unit === 'mL' && quantity >= 1000) {
		return { unit: 'L', scale: 1000 };
	}

	const isRound = quantity >= 100 && quantity % 10 === 0;

	return unit === 'mL' && isRound && CENTILITRE_LOCALES.has(locale) ? { unit: 'cL', scale: 10 } : { unit, scale: 1 };
}

/**
 * What several amounts make together. A weight or a volume wins over a count as soon as every amount has one: a packet
 * of 1 kg is a piece beside three packets of unknown size, and a kilogram beside 500 g. Null when nothing links them,
 * as three onions and 500 g.
 */
export function totalAmount<TAmount extends PackedQuantity>(
	amounts: TAmount[],
): { quantity: number; unit: TAmount['unit'] | 'piece'; container: TAmount['container'] } | null {
	const [first] = amounts;
	const measured = amounts.every(({ unit }) => unit === first?.unit);
	const counted = amounts.every(({ unit, size }) => unit === 'piece' || size !== null);

	if (!first || !(measured || counted)) {
		return null;
	}

	const unit = measured ? first.unit : 'piece';
	const container = amounts.every((amount) => amount.container === first.container) ? first.container : null;

	return {
		unit,
		quantity: roundQuantity(
			amounts.reduce((total, amount) => total + (measured ? amount.quantity : amount.quantity / (amount.size ?? 1)), 0),
		),
		container: unit === 'piece' ? container : null,
	};
}

/**
 * What several batches come in together, or null when one is loose, has no known size or comes in another container.
 * The size is null as soon as two differ or a container is opened: a count alone would then mislead.
 */
export function packsOf<TAmount extends PackedQuantity>(amounts: TAmount[]) {
	const [first] = amounts;
	const shared: TAmount['container'] | undefined = first?.container;

	if (!first || !shared) {
		return null;
	}

	let count = 0;
	let openedCount = 0;

	for (const { quantity, container, size } of amounts) {
		if (container !== shared || size === null) {
			return null;
		}

		const containers = roundQuantity(quantity / size);
		count += Math.ceil(containers);
		openedCount += Number.isInteger(containers) ? 0 : 1;
	}

	const isUniform = openedCount === 0 && amounts.every(({ size }) => size === first.size);

	return { container: shared, count, openedCount, size: isUniform ? first.size : null };
}
