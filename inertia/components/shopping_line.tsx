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
import { type PlannedRecipe, type Shop, type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useShoppingItemActions } from '~/lib/use_shopping_item_actions';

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
	const { putBack } = useShoppingItemActions(item);
	const [dialog, setDialog] = useState<'pick' | 'edit' | null>(null);
	const isTaken = item.taken !== null;
	const wanted = item.wanted && format.short(item.wanted);

	const drawing = useDeparture(isTaken, {
		to: 'basket',
		content: <CategoryMark category={item.category} className="size-13" />,
	});

	return (
		<div data-taken={isTaken ? '' : undefined} className="flex min-w-0 flex-1 items-center gap-1">
			<label ref={drawing} className="-ml-2 grid size-11 shrink-0 cursor-pointer place-items-center">
				<Checkbox
					checked={isTaken}
					onCheckedChange={() => (isTaken ? putBack() : setDialog('pick'))}
					className="size-7 cursor-pointer rounded-full border-2 border-input shadow-none transition-colors duration-300 hover:border-primary data-checked:border-sage-foreground data-checked:bg-sage-foreground"
				/>
				<span className="sr-only">{t('shopping.take', { name: item.name })}</span>
			</label>
			<button
				type="button"
				onClick={() => setDialog(isTaken ? 'pick' : 'edit')}
				className="min-h-15 min-w-0 flex-1 cursor-pointer rounded-md py-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
			>
				<span className="block text-lg leading-snug font-semibold wrap-break-word">
					<span className="struck in-data-taken:text-muted-foreground">{item.name}</span>
				</span>
				<span className="grid text-base text-muted-foreground tabular-nums">
					<span className="col-start-1 row-start-1 flex flex-wrap items-center gap-x-3 in-data-taken:invisible">
						<span className="text-foreground">{wanted ?? t('shopping.how_many')}</span>
						{children}
					</span>
					{item.taken && <TakenAmount taken={format.short(item.taken)} wanted={wanted} />}
				</span>
			</button>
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
 * It lies over what was to buy, which keeps its room: a line ticked must not move the others.
 */
function TakenAmount({ taken, wanted }: { taken: string; wanted: string | null }) {
	const t = useTranslate();
	const isOther = wanted !== null && taken !== wanted;

	return (
		<span className="col-start-1 row-start-1 flex flex-wrap content-start gap-x-1.5">
			<span className="font-semibold text-sage-foreground">
				{isOther ? taken : t('shopping.picked', { amount: taken })}
			</span>
			{isOther && (
				<>
					<span aria-hidden>·</span>
					<span>{t('shopping.instead_of', { amount: wanted })}</span>
				</>
			)}
		</span>
	);
}

export function ShopPrice({ shop, price }: { shop: Shop; price: string }) {
	return (
		<span className="flex flex-wrap items-center gap-x-1.5">
			<ShopMark name={shop.name} className="peer size-5 rounded-md" />
			<span className="peer-data-logo:sr-only">{shop.name}</span>
			{shop.town && <span>{shop.town}</span>}
			<span className="font-semibold text-foreground">{price}</span>
		</span>
	);
}
