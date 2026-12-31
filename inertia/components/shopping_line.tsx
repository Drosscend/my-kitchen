import { type ReactNode, useState } from 'react';
import { CategoryMark } from '~/components/category_mark';
import { useDeparture } from '~/components/flights';
import { ItemDialog } from '~/components/item_dialog';
import { PickDialog } from '~/components/pick_dialog';
import { ShopMark } from '~/components/shop_mark';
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
	children: ReactNode;
}

export function ShoppingLine({ item, recipes, prices, catalog, children }: ShoppingLineProps) {
	const t = useTranslate();
	const format = useQuantityFormat();
	const [dialog, setDialog] = useState<'pick' | 'edit' | null>(null);

	const drawing = useDeparture(item.taken !== null, {
		to: 'basket',
		content: <CategoryMark category={item.category} className="size-13" />,
	});

	return (
		<div className="min-h-0 overflow-hidden">
			<div className="flex items-center gap-1 border-t border-dashed in-[li:first-child]:border-transparent">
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
					className="min-h-15 min-w-0 flex-1 cursor-pointer rounded-md py-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
				>
					<span className="block text-[17px] leading-snug font-semibold wrap-break-word">{item.name}</span>
					<span className="flex flex-wrap items-center gap-x-3 text-[15px] text-muted-foreground tabular-nums">
						<span className="text-foreground">{item.wanted ? format.short(item.wanted) : t('shopping.how_many')}</span>
						{children}
					</span>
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

export function ShopPrice({ shop, price }: { shop: string; price: string }) {
	return (
		<span className="flex flex-wrap items-center gap-x-1.5">
			<ShopMark shop={shop} className="peer size-5 rounded-md" />
			<span className="peer-data-logo:sr-only">{shop}</span>
			<span>{price}</span>
		</span>
	);
}
