import { GripVerticalIcon } from 'lucide-react';
import { useDragControls } from 'motion/react';
import { Reorder } from 'motion/react-m';
import { useState } from 'react';
import { CategoryMark } from '~/components/category_mark';
import { useDeparture } from '~/components/flights';
import { ItemDialog } from '~/components/item_dialog';
import { PickDialog } from '~/components/pick_dialog';
import { StockLevel } from '~/components/stock_level';
import { Checkbox } from '~/components/ui/checkbox';
import { type Catalog } from '~/lib/catalog';
import { type ShoppingPrices } from '~/lib/prices';
import { useQuantityFormat } from '~/lib/quantities';
import { type PlannedRecipe, type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHoldToDrag } from '~/lib/use_hold_to_drag';

const LIFTED = { scale: 1.02, boxShadow: '0 10px 22px -8px rgb(74 55 40 / 0.5)' };
const RESTING = { scale: 1, boxShadow: '0 0px 0px 0px rgb(74 55 40 / 0)' };

interface ShoppingRowProps {
	item: ShoppingItem;
	recipes: PlannedRecipe[];
	prices: ShoppingPrices['items'][number] | undefined;
	catalog: Catalog;
	isJustAdded: boolean;
	isMovable: boolean;
	onDragStart: () => void;
	onDragEnd: () => void;
}

function scrollToRow(row: HTMLLIElement | null) {
	row?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

export function ShoppingRow({
	item,
	recipes,
	prices,
	catalog,
	isJustAdded,
	isMovable,
	onDragStart,
	onDragEnd,
}: ShoppingRowProps) {
	const t = useTranslate();
	const format = useQuantityFormat();
	const controls = useDragControls();
	const { isHeld, handleProps } = useHoldToDrag(controls);

	const drawing = useDeparture(item.taken !== null, {
		to: 'basket',
		content: <CategoryMark category={item.category} className="size-13" />,
	});

	const [dialog, setDialog] = useState<'pick' | 'edit' | null>(null);

	return (
		<Reorder.Item
			value={item.id}
			layout="position"
			dragListener={false}
			dragControls={controls}
			initial={false}
			animate={isHeld ? LIFTED : RESTING}
			whileDrag={LIFTED}
			onDragStart={onDragStart}
			onDragEnd={onDragEnd}
			{...(isMovable ? { 'aria-label': t('shopping.move', { name: item.name }) } : { tabIndex: -1 })}
			ref={isJustAdded ? scrollToRow : undefined}
			data-folded={item.taken ? '' : undefined}
			data-just-added={isJustAdded ? '' : undefined}
			className="relative foldable rounded-md bg-card px-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset data-just-added:animate-just-added"
		>
			<div className="min-h-0 overflow-hidden">
				<div className="flex items-center gap-1 border-t border-dashed">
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
						<span className="block truncate text-[17px] leading-snug font-semibold">{item.name}</span>
						<span className="flex flex-wrap gap-x-1.5 text-[15px] text-muted-foreground">
							<span className="font-semibold text-primary">
								{item.wanted ? t('shopping.to_buy', { amount: format.short(item.wanted) }) : t('shopping.how_many')}
							</span>
							{item.ingredientId && (
								<>
									<span aria-hidden>·</span>
									<StockLevel item={item} />
								</>
							)}
						</span>
						{recipes.length > 0 && (
							<span className="block truncate text-[15px] text-muted-foreground">
								{t('shopping.for_recipes', { recipes: recipes.map(({ title }) => title).join(' · ') })}
							</span>
						)}
					</button>
					{isMovable && (
						<span
							aria-hidden
							{...handleProps}
							className="-mr-2 grid h-15 w-11 shrink-0 cursor-grab touch-pan-y place-items-center text-input select-none active:cursor-grabbing"
						>
							<GripVerticalIcon className="size-5" />
						</span>
					)}
				</div>
			</div>
			<PickDialog
				item={item}
				catalog={catalog}
				open={dialog === 'pick'}
				onOpenChange={(open) => setDialog(open ? 'pick' : null)}
			/>
			<ItemDialog
				item={item}
				prices={prices}
				catalog={catalog}
				open={dialog === 'edit'}
				onOpenChange={(open) => setDialog(open ? 'edit' : null)}
			/>
		</Reorder.Item>
	);
}
