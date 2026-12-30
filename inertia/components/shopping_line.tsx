import { type ReactNode, useState } from 'react';
import { CategoryMark } from '~/components/category_mark';
import { useDeparture } from '~/components/flights';
import { ItemDialog } from '~/components/item_dialog';
import { PickDialog } from '~/components/pick_dialog';
import { Checkbox } from '~/components/ui/checkbox';
import { type Catalog } from '~/lib/catalog';
import { type ShoppingPrices } from '~/lib/prices';
import { useQuantityFormat } from '~/lib/quantities';
import { type PlannedRecipe, type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';

export interface ShoppingLineProps {
	item: ShoppingItem;
	recipes: PlannedRecipe[];
	prices: ShoppingPrices['items'][number] | undefined;
	catalog: Catalog;
	isCompact?: boolean;
	children: ReactNode;
}

export function ShoppingLine({ item, recipes, prices, catalog, isCompact, children }: ShoppingLineProps) {
	const t = useTranslate();
	const format = useQuantityFormat();
	const [dialog, setDialog] = useState<'pick' | 'edit' | null>(null);

	const drawing = useDeparture(item.taken !== null, {
		to: 'basket',
		content: <CategoryMark category={item.category} className="size-13" />,
	});

	return (
		<div className="min-h-0 overflow-hidden">
			<div
				data-compact={isCompact ? '' : undefined}
				className="group/line flex items-center gap-1 border-t border-dashed in-[li:first-child]:border-transparent"
			>
				<label ref={drawing} className="-ml-2 grid size-11 shrink-0 cursor-pointer place-items-center">
					<Checkbox
						checked={item.taken !== null}
						onCheckedChange={() => setDialog('pick')}
						className="size-7 cursor-pointer rounded-full border-2 border-input shadow-none hover:border-primary"
					/>
					<span className="sr-only">{t('shopping.take', { name: item.name })}</span>
				</label>
				<button
					type="button"
					onClick={() => setDialog('edit')}
					className="flex min-h-15 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md py-2 text-left outline-none group-data-compact/line:min-h-12 group-data-compact/line:py-1 focus-visible:ring-3 focus-visible:ring-ring/50"
				>
					<span className="min-w-0 flex-1 group-data-compact/line:flex group-data-compact/line:items-baseline group-data-compact/line:gap-2">
						<span className="block truncate text-[17px] leading-snug font-semibold group-data-compact/line:text-base">
							{item.name}
						</span>
						<span className="block shrink-0 text-[15px] text-muted-foreground group-data-compact/line:text-sm">
							{item.wanted ? format.short(item.wanted) : t('shopping.how_many')}
						</span>
					</span>
					{children}
				</button>
			</div>
			<PickDialog
				item={item}
				catalog={catalog}
				open={dialog === 'pick'}
				onOpenChange={(open) => setDialog(open ? 'pick' : null)}
			/>
			<ItemDialog
				item={item}
				recipes={recipes}
				prices={prices}
				catalog={catalog}
				open={dialog === 'edit'}
				onOpenChange={(open) => setDialog(open ? 'edit' : null)}
			/>
		</div>
	);
}

/**
 * What a line says at its end, one text over the other.
 */
export function LineEnd({ children, detail }: { children: ReactNode; detail: string }) {
	return (
		<span className="flex max-w-3/5 shrink-0 flex-col items-end text-right tabular-nums">
			<span className="flex max-w-full items-center gap-1.5 text-[15px] font-semibold">{children}</span>
			<span className="text-sm text-muted-foreground">{detail}</span>
		</span>
	);
}
