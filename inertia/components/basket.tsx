import { PackageCheckIcon } from 'lucide-react';
import { useState } from 'react';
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
						<div className="flex items-baseline justify-between gap-3">
							<h2 id="basket-title" className="text-xl">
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
					{canScan && taken.length === 0 ? (
						<div className="pointer-events-auto mx-auto flex w-full max-w-lg items-center gap-3 rounded-2xl bg-card py-2 pr-2 pl-4 shadow-[0_12px_28px_-10px_rgb(41_35_30/0.5)]">
							<span className="min-w-0 flex-1 text-[15px] font-semibold tabular-nums">{progress}</span>
							<ScanReceipt className="h-11 rounded-xl px-4 text-[15px]" />
						</div>
					) : (
						<button
							type="button"
							disabled={taken.length === 0}
							onClick={() => setStoring(true)}
							className="group/bar pointer-events-auto mx-auto flex w-full max-w-lg cursor-pointer items-center gap-3 rounded-2xl bg-card py-2 pr-2 pl-4 text-left shadow-[0_12px_28px_-10px_rgb(41_35_30/0.5)] ring-1 ring-foreground/10 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default"
						>
							<span className="min-w-0 flex-1 text-[15px] font-semibold tabular-nums">
								{progress}
								<progress
									aria-hidden
									value={taken.length}
									max={items.length}
									className="mt-1.5 block h-1.5 w-full appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:bg-sage-foreground [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-sage-foreground [&::-webkit-progress-value]:transition-[width] [&::-webkit-progress-value]:duration-300"
								/>
							</span>
							<span className="flex h-11 items-center rounded-xl bg-primary px-4 text-[15px] font-medium text-primary-foreground transition-opacity group-active/bar:opacity-80 group-disabled/bar:opacity-50">
								{t('shopping.basket.store')}
							</span>
						</button>
					)}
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
