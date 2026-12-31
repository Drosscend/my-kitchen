import { GripVerticalIcon } from 'lucide-react';
import { useDragControls } from 'motion/react';
import { Reorder } from 'motion/react-m';
import { useRef } from 'react';
import { ShoppingLine, type ShoppingLineProps, ShopPrice } from '~/components/shopping_line';
import { type ShoppingPrices, usePriceFormat } from '~/lib/prices';
import { useTranslate } from '~/lib/translate';
import { useHoldToDrag } from '~/lib/use_hold_to_drag';

const LIFTED = { scale: 1.02, boxShadow: '0 10px 22px -8px rgb(74 55 40 / 0.5)' };
const RESTING = { scale: 1, boxShadow: '0 0px 0px 0px rgb(74 55 40 / 0)' };

interface ShoppingRowProps extends Omit<ShoppingLineProps, 'children'> {
	isJustAdded: boolean;
	isDragged: boolean;
	onDragStart: () => void;
	onDrop: () => void;
}

function scrollToRow(row: HTMLLIElement | null) {
	row?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

function BestShop({ prices }: { prices: ShoppingPrices['items'][number] }) {
	const { perUnit } = usePriceFormat(prices);
	const [best, ...others] = prices.shops;

	return others.length > 0 && <ShopPrice shop={best.shop} price={perUnit(best.cents)} />;
}

export function ShoppingRow({ isJustAdded, isDragged, onDragStart, onDrop, ...line }: ShoppingRowProps) {
	const { item, prices } = line;
	const t = useTranslate();
	const controls = useDragControls();
	const { isHeld, handleProps } = useHoldToDrag(controls);
	const wasDragged = useRef(false);

	return (
		<Reorder.Item
			value={item.id}
			layout="position"
			dragListener={false}
			dragControls={controls}
			initial={false}
			animate={isHeld ? LIFTED : RESTING}
			whileDrag={LIFTED}
			onPointerDownCapture={() => {
				wasDragged.current = false;
			}}
			onDragStart={() => {
				wasDragged.current = true;
				onDragStart();
			}}
			onDragEnd={onDrop}
			onKeyUp={({ key }) => {
				if (key === ' ' || key === 'Escape') {
					onDrop();
				}
			}}
			onBlur={({ target, currentTarget }) => {
				if (target === currentTarget) {
					onDrop();
				}
			}}
			onClickCapture={(event) => {
				// A click of the keyboard counts none: the drag only stands in the way of the click of its own pointer.
				if (wasDragged.current && event.detail > 0) {
					event.preventDefault();
					event.stopPropagation();
				}
			}}
			aria-label={t('shopping.move', { name: item.name })}
			ref={isJustAdded ? scrollToRow : undefined}
			data-just-added={isJustAdded ? '' : undefined}
			data-dragged={isDragged ? '' : undefined}
			className="relative bg-card px-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset data-dragged:z-2! data-dragged:rounded-md data-just-added:animate-just-added sm:px-5"
		>
			<div
				{...handleProps}
				className="flex touch-pan-y items-center gap-3 border-t border-dashed select-none [-webkit-touch-callout:none] in-[li:first-child]:border-transparent @shopping:gap-4"
			>
				<ShoppingLine {...line}>{prices && <BestShop prices={prices} />}</ShoppingLine>
				<GripVerticalIcon aria-hidden className="size-5 shrink-0 cursor-grab text-input pointer-coarse:hidden" />
			</div>
		</Reorder.Item>
	);
}
