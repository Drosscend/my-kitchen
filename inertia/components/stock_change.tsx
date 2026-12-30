import { ArrowRightIcon } from 'lucide-react';
import { type Amount } from '~/lib/amount_choice';
import { useQuantityFormat } from '~/lib/quantities';
import { stockChange } from '~/lib/shopping_stock';
import { type ShoppingItem } from '~/lib/shopping_types';

export function StockChange({ item, purchase }: { item: ShoppingItem; purchase: Amount }) {
	const format = useQuantityFormat();
	const { before, after } = stockChange(item, purchase);

	return (
		<span className="inline-flex shrink-0 items-center gap-2 tabular-nums">
			{before.quantity === 0 && before.unit === 'piece' ? '0' : format.inStock(before)}
			<ArrowRightIcon aria-hidden className="size-4" />
			<b className="text-sage-foreground">{format.inStock(after)}</b>
		</span>
	);
}
