import { type ReactNode, useState } from 'react';
import { CategoryMark } from '~/components/category_mark';
import { useDeparture } from '~/components/flights';
import { ItemDialog } from '~/components/item_dialog';
import { PickDialog } from '~/components/pick_dialog';
import { ShopMark } from '~/components/shop_mark';
import { ShoppingAmount } from '~/components/shopping_amount';
import { type Catalog } from '~/lib/catalog';
import { type ShoppingPrices } from '~/lib/prices';
import { useQuantityFormat } from '~/lib/quantities';
import { type PlannedRecipe, type Shop, type ShoppingItem } from '~/lib/shopping_types';

export interface ShoppingLineProps {
	item: ShoppingItem;
	recipes: PlannedRecipe[];
	prices: ShoppingPrices['items'][number] | undefined;
	catalog: Catalog;
	children: ReactNode;
}

export function ShoppingLine({ item, recipes, prices, catalog, children }: ShoppingLineProps) {
	const [dialog, setDialog] = useState<'pick' | 'edit' | null>(null);
	const format = useQuantityFormat();
	const isTaken = item.taken !== null;

	const drawing = useDeparture(isTaken, {
		to: 'basket',
		content: <CategoryMark category={item.category} className="size-13" />,
	});

	return (
		<div data-taken={isTaken ? '' : undefined} className="flex min-w-0 flex-1 items-center gap-(--column-gap)">
			<button
				type="button"
				onClick={() => setDialog('edit')}
				className="flex min-h-16 min-w-0 flex-1 cursor-pointer flex-col justify-center rounded-md py-1.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 @shopping:min-h-13 @shopping:flex-row @shopping:items-center @shopping:gap-4"
			>
				<span className="text-lg leading-snug font-semibold wrap-break-word @shopping:flex-1">
					<span className="struck in-data-taken:text-muted-foreground">{item.name}</span>
					{item.wanted.size !== null && (
						<span className="block text-base font-normal text-muted-foreground">{format.packs(item.wanted)}</span>
					)}
				</span>
				<span className="flex min-w-0 text-base text-muted-foreground tabular-nums @shopping:w-(--price-column)">
					{children}
				</span>
			</button>
			<ShoppingAmount item={item} kind="wanted" onOpen={() => setDialog('edit')} />
			<span ref={drawing} className="shrink-0">
				<ShoppingAmount item={item} kind="taken" onOpen={() => setDialog('pick')} />
			</span>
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

export function ShopPrice({ shop, price }: { shop: Shop; price: string }) {
	return (
		<span className="group/shop flex min-w-0 flex-wrap items-center gap-x-1.5">
			<span className="flex items-center gap-1.5">
				<ShopMark name={shop.name} className="size-5 rounded-md" />
				<span className="font-semibold text-foreground">{price}</span>
			</span>
			<span className="truncate group-has-data-logo/shop:sr-only">{shop.name}</span>
			{shop.town && <span className="truncate">{shop.town}</span>}
		</span>
	);
}
