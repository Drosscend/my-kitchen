import { useState } from 'react';
import { BasketDrawing } from '~/components/basket_drawing';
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
			<div className="pointer-events-none fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 px-3 pb-4 md:bottom-0 md:pb-6">
				<div className="pointer-events-auto mx-auto flex w-full max-w-lg items-center gap-3 rounded-2xl bg-card p-2 shadow-[0_12px_28px_-10px_rgb(41_35_30/0.5)] ring-1 ring-foreground/10">
					<p className="flex min-w-0 flex-1 items-center gap-2 text-[15px] font-semibold tabular-nums">
						<BasketDrawing items={taken} className="-mt-6" />
						{t('shopping.basket.progress', counts)}
					</p>
					{canScan && taken.length === 0 ? (
						<ScanReceipt className="h-11 rounded-xl px-4 text-[15px]" />
					) : (
						<Button
							disabled={taken.length === 0}
							onClick={() => setStoring(true)}
							className="h-11 rounded-xl px-4 text-[15px]"
						>
							{t('shopping.basket.store')}
						</Button>
					)}
				</div>
			</div>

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
