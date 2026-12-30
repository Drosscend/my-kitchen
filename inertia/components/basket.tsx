import { PackageCheckIcon } from 'lucide-react';
import { useState } from 'react';
import { BasketDrawing } from '~/components/basket_drawing';
import { BasketRow } from '~/components/basket_row';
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
	const progress = t('shopping.basket.progress', { taken: taken.length, total: items.length });

	return (
		<>
			<section
				data-folded={taken.length > 0 ? undefined : ''}
				aria-labelledby="basket-title"
				className="foldable lg:sticky lg:top-6"
			>
				<div className="min-h-0 overflow-clip [overflow-clip-margin:0.5rem]">
					<div className="rounded-xl bg-note-ok px-4 pt-4 pb-2 ring-[1.5px] ring-sage">
						<div className="flex items-center gap-3">
							<BasketDrawing items={taken} className="-my-2 max-lg:hidden" />
							<h2 id="basket-title" className="flex-1 text-xl">
								{t('shopping.in_basket')}
							</h2>
							<span className="hidden font-semibold tabular-nums lg:inline">{progress}</span>
						</div>
						<ul className="mt-1.5">
							{items.map((item) => (
								<BasketRow key={item.id} item={item} catalog={catalog} />
							))}
						</ul>
						<Button onClick={() => setStoring(true)} className="my-2 hidden h-12 w-full text-base lg:inline-flex">
							<PackageCheckIcon data-icon="inline-start" />
							{t('shopping.basket.store')}
						</Button>
					</div>
				</div>
			</section>

			{items.length > 0 && (
				<div className="pointer-events-none fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 px-3 pb-4 md:bottom-0 md:pb-6 lg:hidden">
					<div className="pointer-events-auto relative mx-auto flex w-full max-w-lg items-center gap-3 rounded-2xl bg-card p-2 shadow-[0_12px_28px_-10px_rgb(41_35_30/0.5)] ring-1 ring-foreground/10">
						<BasketDrawing items={taken} className="-mt-6" />
						<span className="min-w-0 flex-1 text-[15px] font-semibold tabular-nums">
							{progress}
							<progress
								aria-hidden
								value={taken.length}
								max={items.length}
								className="mt-1.5 block h-1.5 w-full appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:bg-sage-foreground [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-sage-foreground [&::-webkit-progress-value]:transition-[width] [&::-webkit-progress-value]:duration-300"
							/>
						</span>
						{canScan && taken.length === 0 ? (
							<ScanReceipt className="h-11 rounded-xl px-4 text-[15px]" />
						) : (
							<Button
								disabled={taken.length === 0}
								onClick={() => setStoring(true)}
								className="h-11 rounded-xl px-4 text-[15px] after:absolute after:inset-0 after:rounded-2xl"
							>
								{t('shopping.basket.store')}
							</Button>
						)}
					</div>
				</div>
			)}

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
