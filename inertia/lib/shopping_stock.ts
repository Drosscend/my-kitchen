import { totalAmount } from '#core/quantity';
import { type Amount, type SizeUnit } from '~/lib/amount_choice';
import { type ShoppingItem } from '~/lib/shopping_types';

type Stock = Pick<Amount, 'quantity' | 'unit' | 'container'>;

/**
 * What the pantry holds before and after a purchase. One that cannot be counted with the rest starts a line of its own.
 */
export function stockChange(item: ShoppingItem, purchase: Amount) {
	const after = totalAmount([...item.stock, purchase]);
	const before = after && totalAmount(item.stock);

	const empty: Stock = { quantity: 0, unit: purchase.unit, container: null };

	return { before: before ?? empty, after: after ?? purchase };
}

/**
 * What the stock is weighed in, null when it is counted or empty.
 */
export function measureOf(item: ShoppingItem): SizeUnit | null {
	const unit = totalAmount(item.stock)?.unit;

	return unit === undefined || unit === 'piece' ? null : unit;
}
