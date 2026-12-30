import type {
	Container,
	ExpiryKind,
	IngredientCategory,
	IngredientState,
	IngredientUnit,
} from '#inventory/domain/catalog';

/**
 * The state and the kind of date are left out when those of the category fit.
 */
interface ProductEntry {
	name: string;
	quantity: number;
	unit: IngredientUnit;
	container?: Container;
	aliases?: string[];
	state?: IngredientState;
	expiryKind?: ExpiryKind;
}

export type CommonProductList = Record<IngredientCategory, ProductEntry[]>;
