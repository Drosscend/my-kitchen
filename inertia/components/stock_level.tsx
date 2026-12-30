import { totalAmount } from '#core/quantity';
import { useQuantityFormat } from '~/lib/quantities';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';

export function StockLevel({ item }: { item: ShoppingItem }) {
	const t = useTranslate();
	const format = useQuantityFormat();
	const stock = totalAmount(item.stock);

	return stock ? (
		<span>{t('shopping.in_stock', { amount: format.inStock(stock) })}</span>
	) : (
		<span>{t('shopping.out_of_stock')}</span>
	);
}
