import { BasketDrawing } from '~/components/basket_drawing';
import { FloatingBar } from '~/components/floating_bar';
import { ScanReceipt } from '~/components/scan_receipt';
import { StorePurchases } from '~/components/store_purchases';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';

interface BasketProps {
	items: ShoppingItem[];
	canScan: boolean;
}

export function Basket({ items, canScan }: BasketProps) {
	const t = useTranslate();
	const taken = items.filter((item) => item.taken);

	return (
		<FloatingBar>
			<p className="relative mr-auto flex shrink-0 max-[22rem]:hidden">
				<BasketDrawing items={taken} className="-mt-6" />
				<span
					aria-hidden
					className="absolute inset-x-0 bottom-0.5 mx-auto w-fit rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground tabular-nums"
				>
					{taken.length}/{items.length}
				</span>
				<span className="sr-only">{t('shopping.basket.progress', { taken: taken.length, total: items.length })}</span>
			</p>
			<StorePurchases items={taken} variant={canScan ? 'outline' : 'default'} />
			{canScan && (
				<ScanReceipt size="lg">
					<span className="max-[24.375rem]:hidden">{t('shopping.basket.scan')}</span>
					<span className="min-[24.375rem]:hidden">{t('shopping.basket.scan_short')}</span>
				</ScanReceipt>
			)}
		</FloatingBar>
	);
}
