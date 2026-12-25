import { type Locale } from '#core/domain/locale';

interface RecipeUnits {
	/**
	 * The singular first, then the plural when it differs.
	 */
	units: [singular: string, plural?: string][];
	shorthands: Record<string, string>;
	/**
	 * What links a unit to its ingredient, such as "de" in "200 g de farine".
	 */
	linkingWords: RegExp;
}

export const recipeUnits: Record<Locale, RecipeUnits> = {
	fr: {
		units: [
			['g'],
			['kg'],
			['mL'],
			['cL'],
			['L'],
			['c. à s.'],
			['c. à c.'],
			['pincée', 'pincées'],
			['gousse', 'gousses'],
			['tranche', 'tranches'],
			['sachet', 'sachets'],
			['boîte', 'boîtes'],
			['verre', 'verres'],
			['brin', 'brins'],
			['feuille', 'feuilles'],
		],
		shorthands: { gr: 'g', cs: 'c. à s.', cc: 'c. à c.' },
		linkingWords: /^(de( |$)|d’|d')/i,
	},
	en: {
		units: [
			['g'],
			['kg'],
			['ml'],
			['cl'],
			['L'],
			['tbsp'],
			['tsp'],
			['cup', 'cups'],
			['oz'],
			['lb'],
			['pinch', 'pinches'],
			['clove', 'cloves'],
			['slice', 'slices'],
			['packet', 'packets'],
			['tin', 'tins'],
			['glass', 'glasses'],
			['sprig', 'sprigs'],
			['leaf', 'leaves'],
		],
		shorthands: {
			tablespoon: 'tbsp',
			tablespoons: 'tbsp',
			teaspoon: 'tsp',
			teaspoons: 'tsp',
			can: 'tin',
			cans: 'tins',
		},
		linkingWords: /^of( |$)/i,
	},
};
