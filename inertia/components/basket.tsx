import { ChevronUpIcon, PackageCheckIcon } from 'lucide-react';
import { useState } from 'react';
import { BasketDrawing } from '~/components/basket_drawing';
import { BasketRow } from '~/components/basket_row';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { ScanReceipt } from '~/components/scan_receipt';
import { StorePurchasesDialog } from '~/components/store_purchases_dialog';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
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
	const [dialog, setDialog] = useState<'basket' | 'store' | null>(null);
	const taken = items.filter((item) => item.taken);
	const counts = { taken: taken.length, total: items.length };

	return (
		<>
			<div className="pointer-events-none fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 px-3 pb-4 md:bottom-0 md:pb-6">
				<div className="pointer-events-auto mx-auto flex w-full max-w-lg items-center gap-3 rounded-2xl bg-card p-2 shadow-[0_12px_28px_-10px_rgb(41_35_30/0.5)] ring-1 ring-foreground/10">
					<DialogSheet open={dialog === 'basket'} onOpenChange={(open) => setDialog(open ? 'basket' : null)}>
						<DialogTrigger
							disabled={taken.length === 0}
							className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-xl text-left text-[15px] font-semibold tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default"
						>
							<BasketDrawing items={taken} className="-mt-6" />
							{t('shopping.basket.progress', counts)}
							{taken.length > 0 && <ChevronUpIcon aria-hidden className="size-4.5 shrink-0" />}
						</DialogTrigger>
						<DialogSheetContent>
							<DialogHeader>
								<DialogTitle className="pr-8 text-xl font-extrabold">{t('shopping.basket.title')}</DialogTitle>
							</DialogHeader>
							<ul className="-mt-4">
								{items.map((item) => (
									<BasketRow key={item.id} item={item} catalog={catalog} />
								))}
							</ul>
							<Button
								disabled={taken.length === 0}
								onClick={() => setDialog('store')}
								className="h-12 w-full text-base"
							>
								<PackageCheckIcon data-icon="inline-start" />
								{t('shopping.basket.store')}
							</Button>
						</DialogSheetContent>
					</DialogSheet>
					{canScan && taken.length === 0 ? (
						<ScanReceipt className="h-11 rounded-xl px-4 text-[15px]" />
					) : (
						<Button
							disabled={taken.length === 0}
							onClick={() => setDialog('store')}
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
				open={dialog === 'store'}
				onOpenChange={(open) => setDialog(open ? 'store' : null)}
			/>
		</>
	);
}
