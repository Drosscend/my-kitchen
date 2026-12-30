import { Reorder } from 'motion/react-m';
import { type ReactNode } from 'react';
import { AISLE_SWATCHES } from '~/lib/aisles';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';

interface ShoppingAisleProps {
	aisle: ShoppingItem['aisle'];
	order: string[];
	onReorder: (order: string[], movedId: string) => void;
	children: ReactNode;
}

/**
 * The list reaches under the name of its aisle: an item dropped on the name enters the aisle, even an empty one.
 */
export function ShoppingAisle({ aisle, order, onReorder, children }: ShoppingAisleProps) {
	const t = useTranslate();

	return (
		<section data-swatch={AISLE_SWATCHES[aisle]} aria-labelledby={`aisle-${aisle}`}>
			<div className="sticky top-0 z-1 flex h-11 items-center gap-2.5 border-card bg-muted px-4 in-[section+section]:border-t sm:px-5">
				<span aria-hidden className="size-4.5 shrink-0 magnet" />
				<h2 id={`aisle-${aisle}`} className="text-xl">
					{t(`catalog.aisles.${aisle}`)}
				</h2>
				{order.length === 0 && <span className="ml-auto text-[15px] text-muted-foreground">{t('shopping.empty')}</span>}
			</div>
			<Reorder.Group axis="y" values={order} onReorder={onReorder} className="-mt-11 pt-11 in-data-dragging:bg-accent">
				{children}
			</Reorder.Group>
		</section>
	);
}
