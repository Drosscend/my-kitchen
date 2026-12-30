import { useRouter } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { Reorder } from 'motion/react-m';
import { useState } from 'react';
import { ShoppingRow } from '~/components/shopping_row';
import { fitRows } from '~/lib/card_columns';
import { type Catalog } from '~/lib/catalog';
import { withItemPlaced } from '~/lib/optimistic';
import { type ShoppingPrices } from '~/lib/prices';
import { type PlannedRecipe, type ShoppingItem } from '~/lib/shopping_types';
import { type Swatch } from '~/lib/swatch';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

const AISLE_SWATCHES = {
	produce: 'sage',
	chilled: 'cornflower',
	grocery: 'mustard',
	frozen: 'cornflower',
	other: 'neutral',
} satisfies Record<ShoppingItem['aisle'], Swatch>;

/**
 * Inertia shows the optimistic list a moment after the drop: until then, the order stays over the items it was dropped on.
 */
interface Drag {
	order: string[];
	droppedOn: ShoppingItem[] | null;
}

interface ShoppingAisleProps {
	aisle: ShoppingItem['aisle'];
	items: ShoppingItem[];
	plannedRecipes: PlannedRecipe[];
	prices: ShoppingPrices;
	catalog: Catalog;
}

export function ShoppingAisle({ aisle, items, plannedRecipes, prices, catalog }: ShoppingAisleProps) {
	const { flash } = usePage();
	const t = useTranslate();
	const household = useHousehold();
	const router = useRouter();
	const [drag, setDrag] = useState<Drag | null>(null);
	const isDragging = drag !== null && drag.droppedOn === null;
	const listedOrder = items.filter((item) => !item.taken).map(({ id }) => id);
	const order = drag && (isDragging || drag.droppedOn === items) ? drag.order : listedOrder;
	const rows = order === listedOrder ? items : items.toSorted((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

	function place(id: string, newOrder: string[]) {
		const previousId = newOrder[newOrder.indexOf(id) - 1] ?? null;

		router.visit(
			{ route: 'shopping.move', routeParams: { household: household.id, id } },
			{
				preserveScroll: true,
				preserveState: true,
				data: { previousId },
				optimistic: withItemPlaced(id, previousId),
			},
		);
	}

	function drop(id: string) {
		const isMoved = order.indexOf(id) !== listedOrder.indexOf(id);
		setDrag(isMoved ? { order, droppedOn: items } : null);

		if (isMoved) {
			place(id, order);
		}
	}

	return (
		<div ref={fitRows} data-folded={listedOrder.length === 0 ? '' : undefined} className="foldable pb-8">
			<div className="min-h-0 overflow-clip [overflow-clip-margin:1.5rem]">
				<section
					data-swatch={AISLE_SWATCHES[aisle]}
					className="relative rounded-[4px_4px_14px_4px] bg-card px-4 pt-5 pb-2 shadow-[0_1px_0_rgb(41_35_30/0.07),0_12px_22px_-14px_rgb(74_55_40/0.55)] sm:px-5"
				>
					<span aria-hidden className="absolute -top-2.25 left-1/2 size-5 -translate-x-1/2 magnet" />
					<h2 className="mb-1 text-xl">{t(`catalog.aisles.${aisle}`)}</h2>
					<div
						data-dragging={isDragging ? '' : undefined}
						className="-mx-2 overflow-hidden data-dragging:overflow-visible"
					>
						<Reorder.Group
							axis="y"
							values={order}
							onReorder={(newOrder, id) =>
								isDragging ? setDrag({ order: newOrder, droppedOn: null }) : place(id, newOrder)
							}
							className="-mt-px"
						>
							{rows.map((item) => (
								<ShoppingRow
									key={item.id}
									item={item}
									recipes={plannedRecipes.filter(({ itemIds }) => itemIds.includes(item.id))}
									prices={prices.items.find(({ itemId }) => itemId === item.id)}
									catalog={catalog}
									isJustAdded={flash.listed?.id === item.id}
									isMovable={order.length > 1}
									onDragStart={() => setDrag({ order: listedOrder, droppedOn: null })}
									onDragEnd={() => drop(item.id)}
								/>
							))}
						</Reorder.Group>
					</div>
				</section>
			</div>
		</div>
	);
}
