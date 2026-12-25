type Dimension = 'mass' | 'volume';

interface UnitDefinition {
	dimension: Dimension;
	toBase: number;
}

export const CONVERSION_UNITS = {
	g: { dimension: 'mass', toBase: 1 },
	kg: { dimension: 'mass', toBase: 1000 },
	mL: { dimension: 'volume', toBase: 1 },
	cL: { dimension: 'volume', toBase: 10 },
	L: { dimension: 'volume', toBase: 1000 },
	cac: { dimension: 'volume', toBase: 5 },
	cas: { dimension: 'volume', toBase: 15 },
} satisfies Record<string, UnitDefinition>;

export type ConversionUnit = keyof typeof CONVERSION_UNITS;

function unitKeys() {
	// SAFETY: The catalog is an object literal, so its runtime keys are exactly its key type.
	return Object.keys(CONVERSION_UNITS) as ConversionUnit[];
}

export const CONVERSION_UNIT_VALUES = unitKeys();

export const INGREDIENT_DENSITIES = [
	{ id: 'water', density: 1.0 },
	{ id: 'flour', density: 0.55 },
	{ id: 'sugar', density: 0.85 },
	{ id: 'icing_sugar', density: 0.56 },
	{ id: 'melted_butter', density: 0.91 },
	{ id: 'oil', density: 0.92 },
	{ id: 'milk', density: 1.03 },
	{ id: 'cream', density: 1.01 },
	{ id: 'honey', density: 1.42 },
	{ id: 'cocoa_powder', density: 0.52 },
	{ id: 'fine_salt', density: 1.22 },
	{ id: 'raw_rice', density: 0.85 },
	{ id: 'rolled_oats', density: 0.35 },
];

export function needsDensity(from: ConversionUnit, to: ConversionUnit) {
	return CONVERSION_UNITS[from].dimension !== CONVERSION_UNITS[to].dimension;
}

/**
 * Null when crossing mass and volume without a density (g/mL).
 */
export function convert(value: number, from: ConversionUnit, to: ConversionUnit, density?: number) {
	const source = CONVERSION_UNITS[from];
	const target = CONVERSION_UNITS[to];

	if (source.dimension === target.dimension) {
		return (value * source.toBase) / target.toBase;
	}

	if (density === undefined) {
		return null;
	}

	const base = value * source.toBase;
	const converted = source.dimension === 'volume' ? base * density : base / density;

	return converted / target.toBase;
}
