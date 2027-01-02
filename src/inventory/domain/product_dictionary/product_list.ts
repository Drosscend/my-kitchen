import type { Container, IngredientCategory, IngredientState, IngredientUnit } from '#inventory/domain/catalog';

/**
 * A product with the amount people usually buy: in a container, its weight or volume is what one holds. The state is
 * left out when the one of the category fits.
 */
interface UsualProduct {
	name: string;
	quantity: number;
	unit: IngredientUnit;
	container?: Container;
	aliases?: string[];
	state?: IngredientState;
}

/**
 * One name per line.
 */
type Names = Partial<Record<IngredientState, string>>;

interface CategoryProducts {
	usual: UsualProduct[];
	/**
	 * What a shop sells, suggested while somebody types.
	 */
	names: Names;
	/**
	 * Dishes, brands, abbreviations and slips: never suggested, they only teach where such a name goes.
	 */
	examples: Names;
}

/**
 * A name that is known goes somewhere: "other" is for the rest.
 */
export type ProductList = Record<Exclude<IngredientCategory, 'other'>, CategoryProducts>;
