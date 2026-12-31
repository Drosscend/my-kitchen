import { useState } from 'react';
import { BasketDrawing } from '~/components/basket_drawing';
import { FloatingBar } from '~/components/floating_bar';
import { ScanReceipt } from '~/components/scan_receipt';
import { StorePurchasesDialog } from '~/components/store_purchases_dialog';
import { Button } from '~/components/ui/button';
import { type Catalog } from '~/lib/catalog';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';

interface BasketProps {
	items: ShoppingItem[];
	catalog: Catalog;
	canScan: boolean;
}

export function Basket({ items, catalog, canScan }: BasketProps) {
	const t = useTranslate();
	const [isStoring, setStoring] = useState(false);
	const taken = items.filter((item) => item.taken);
	const counts = { taken: taken.length, total: items.length };

	return (
		<>
			<FloatingBar>
				<p className="flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold tabular-nums">
					<BasketDrawing items={taken} className="-mt-6" />
					{t('shopping.basket.progress', counts)}
				</p>
				{canScan && taken.length === 0 ? (
					<ScanReceipt size="lg" />
				) : (
					<Button disabled={taken.length === 0} onClick={() => setStoring(true)} size="lg">
						{t('shopping.basket.store')}
					</Button>
				)}
			</FloatingBar>

			<StorePurchasesDialog
				items={taken}
				catalog={catalog}
				canScan={canScan}
				open={isStoring}
				onOpenChange={setStoring}
			/>
		</>
	);
}
