import { type ShoppingItem } from '~/lib/shopping_types';
import { type Swatch } from '~/lib/swatch';

export const AISLE_SWATCHES = {
	produce: 'sage',
	chilled: 'cornflower',
	grocery: 'mustard',
	frozen: 'cornflower',
	household: 'cinnamon',
	other: 'neutral',
} satisfies Record<ShoppingItem['aisle'], Swatch>;
