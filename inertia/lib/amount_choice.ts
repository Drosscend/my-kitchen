import { containerCount, roundQuantity } from '#core/quantity';
import { type ShoppingItem } from '~/lib/shopping_types';

export type Amount = ShoppingItem['wanted'];

type Container = NonNullable<Amount['container']>;

export type SizeUnit = Exclude<Amount['unit'], 'piece'>;

export type Kind = Container | 'piece' | 'loose';

/**
 * An amount as people say it: how many, of what, of which size. The size of something loose is its weight.
 */
export interface AmountChoice {
	count: number;
	kind: Kind;
	size: number | null;
	sizeUnit: SizeUnit;
}

const CONTAINER_SIZES: Record<Container, Record<SizeUnit, number[]>> = {
	jar: { g: [100, 190, 250, 350, 420, 500, 720, 1000], mL: [100, 200, 250, 370, 500, 720, 1000] },
	packet: { g: [100, 200, 250, 400, 500, 750, 1000, 1500, 2000, 2500, 5000], mL: [200, 500, 1000] },
	box: { g: [100, 200, 400, 500, 800], mL: [200, 330, 400, 500, 1000] },
	bottle: { g: [250, 500, 750, 1000], mL: [250, 330, 500, 750, 1000, 1500, 2000, 3000, 5000] },
	carton: { g: [200, 500, 1000], mL: [200, 250, 500, 1000] },
	roll: { g: [200, 230, 250, 280, 300, 400, 500], mL: [200, 250, 500] },
};

const LOOSE_SIZES = [50, 100, 150, 200, 250, 300, 400, 500, 750, 1000, 1500, 2000, 2500, 3000, 4000, 5000];

const USUAL_SIZES: Record<Container, Record<SizeUnit, number>> = {
	jar: { g: 420, mL: 370 },
	packet: { g: 500, mL: 500 },
	box: { g: 400, mL: 400 },
	bottle: { g: 500, mL: 1000 },
	carton: { g: 500, mL: 1000 },
	roll: { g: 230, mL: 250 },
};

const COUNTS = Array.from({ length: 30 }, (_, index) => index + 1);

export function choiceOf({ quantity, unit, container, size }: Amount): AmountChoice {
	const sizeUnit = unit === 'piece' ? sizeUnitOf(container ?? 'piece', null) : unit;
	const count = containerCount({ quantity, container, size });

	if (container !== null && count !== null) {
		return { count, kind: container, size, sizeUnit };
	}

	return unit === 'piece'
		? { count: quantity, kind: 'piece', size: null, sizeUnit }
		: { count: 1, kind: 'loose', size: quantity, sizeUnit };
}

export function amountOfChoice({ count, kind, size, sizeUnit }: AmountChoice): Amount {
	const container = kind === 'piece' || kind === 'loose' ? null : kind;

	return size === null
		? { quantity: count, unit: 'piece', container, size: null }
		: { quantity: roundQuantity(count * size), unit: sizeUnit, container, size: container && size };
}

function sizeUnitOf(kind: Kind, measure: SizeUnit | null): SizeUnit {
	return measure ?? (kind === 'bottle' || kind === 'carton' ? 'mL' : 'g');
}

/**
 * A product already weighed asks for a size, or its new pack could not be counted with the others.
 */
export function withKind(choice: AmountChoice, kind: Kind, measure: SizeUnit | null): AmountChoice {
	const sizeUnit = sizeUnitOf(kind, measure);

	if (kind === 'piece') {
		return { ...choice, kind, size: null, sizeUnit };
	}

	if (kind === 'loose') {
		return { ...choice, kind, size: 500, sizeUnit };
	}

	if (choice.kind !== 'loose' && choice.size !== null) {
		return { ...choice, kind };
	}

	return { ...choice, kind, size: measure && USUAL_SIZES[kind][measure], sizeUnit };
}

function withCurrent(values: number[], current: number | null) {
	return current === null || values.includes(current) ? values : [...values, current].sort((a, b) => a - b);
}

export function countsFor({ count }: AmountChoice) {
	return withCurrent(COUNTS, count);
}

/**
 * Null stands for no size.
 */
export function sizesFor({ kind, size, sizeUnit }: AmountChoice): (number | null)[] {
	if (kind === 'piece') {
		return [null];
	}

	return kind === 'loose'
		? withCurrent(LOOSE_SIZES, size)
		: [null, ...withCurrent(CONTAINER_SIZES[kind][sizeUnit], size)];
}

const TYPED_UNITS = new Map<string, { sizeUnit: SizeUnit; scale: number }>([
	['g', { sizeUnit: 'g', scale: 1 }],
	['kg', { sizeUnit: 'g', scale: 1000 }],
	['ml', { sizeUnit: 'mL', scale: 1 }],
	['cl', { sizeUnit: 'mL', scale: 10 }],
	['dl', { sizeUnit: 'mL', scale: 100 }],
	['l', { sizeUnit: 'mL', scale: 1000 }],
]);

/**
 * "1,5 kg", "75 cl", or a bare number in the unit of the choice. Null when it reads as no size.
 */
export function typedSize(
	text: string,
	sizeUnit: SizeUnit,
): (Pick<AmountChoice, 'sizeUnit'> & { size: number }) | null {
	const [, digits, word] = /^\s*(\d+(?:[.,]\d+)?)\s*([a-z]*)\s*$/i.exec(text) ?? [];
	const typed = word ? TYPED_UNITS.get(word.toLowerCase()) : { sizeUnit, scale: 1 };
	const value = Number(digits?.replace(',', '.'));

	return typed && value > 0 ? { size: roundQuantity(value * typed.scale), sizeUnit: typed.sizeUnit } : null;
}

export function isSameChoice(a: AmountChoice, b: AmountChoice) {
	return a.count === b.count && a.kind === b.kind && a.size === b.size && a.sizeUnit === b.sizeUnit;
}
