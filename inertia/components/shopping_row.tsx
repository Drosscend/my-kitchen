import { useDragControls } from 'motion/react';
import { Reorder } from 'motion/react-m';
import { useRef } from 'react';
import { ShopMark } from '~/components/shop_mark';
import { LineEnd, ShoppingLine, type ShoppingLineProps } from '~/components/shopping_line';
import { type ShoppingPrices, usePriceFormat } from '~/lib/prices';
import { useTranslate } from '~/lib/translate';
import { useHoldToDrag } from '~/lib/use_hold_to_drag';

const LIFTED = { scale: 1.02, boxShadow: '0 10px 22px -8px rgb(74 55 40 / 0.5)' };
const RESTING = { scale: 1, boxShadow: '0 0px 0px 0px rgb(74 55 40 / 0)' };

interface ShoppingRowProps extends Omit<ShoppingLineProps, 'isCompact' | 'children'> {
	isJustAdded: boolean;
	isMovable: boolean;
	onDragStart: () => void;
	onDragEnd: () => void;
}

function scrollToRow(row: HTMLLIElement | null) {
	row?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

function BestShop({ prices }: { prices: ShoppingPrices['items'][number] }) {
	const { perUnit } = usePriceFormat(prices);
	const [best, ...others] = prices.shops;

	return (
		others.length > 0 && (
			<LineEnd detail={perUnit(best.cents)}>
				<ShopMark shop={best.shop} className="size-5 rounded-md" />
				<span className="truncate">{best.shop}</span>
			</LineEnd>
		)
	);
}

export function ShoppingRow({ isJustAdded, isMovable, onDragStart, onDragEnd, ...line }: ShoppingRowProps) {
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
			onDragEnd={onDragEnd}
			onClickCapture={(event) => {
				if (wasDragged.current) {
					event.preventDefault();
					event.stopPropagation();
				}
			}}
			aria-label={isMovable ? t('shopping.move', { name: item.name }) : undefined}
			ref={isJustAdded ? scrollToRow : undefined}
			data-folded={item.taken ? '' : undefined}
			data-just-added={isJustAdded ? '' : undefined}
			className="relative foldable rounded-md bg-card px-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset data-just-added:animate-just-added"
		>
			<div
				{...(isMovable ? handleProps : undefined)}
				className="min-h-0 touch-pan-y overflow-hidden select-none [-webkit-touch-callout:none]"
			>
				<ShoppingLine {...line}>{prices && <BestShop prices={prices} />}</ShoppingLine>
			</div>
		</Reorder.Item>
	);
}
