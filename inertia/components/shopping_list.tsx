import { useRouter } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { Reorder } from 'motion/react-m';
import { useState } from 'react';
import { PlannedRecipes } from '~/components/planned_recipes';
import { ShoppingAisle } from '~/components/shopping_aisle';
import { ShoppingRow } from '~/components/shopping_row';
import { type Catalog } from '~/lib/catalog';
import { withItemPlaced } from '~/lib/optimistic';
import { type ShoppingPrices } from '~/lib/prices';
import { type PlannedRecipe, type ShoppingItem } from '~/lib/shopping_types';
import { useHousehold } from '~/lib/use_household';

type Aisle = ShoppingItem['aisle'];

const COLUMNS = [
	['produce', 'chilled'],
	['grocery', 'frozen', 'other'],
] satisfies Aisle[][];

/**
 * Inertia shows the optimistic list a moment after the drop: until then, the order stays over the items it was dropped on.
 */
interface Drag {
	id: string;
	order: Record<Aisle, string[]>;
	droppedOn: ShoppingItem[] | null;
}

interface ShoppingListProps {
	items: ShoppingItem[];
	plannedRecipes: PlannedRecipe[];
	prices: ShoppingPrices;
	catalog: Catalog;
}

function orderOf(items: ShoppingItem[]) {
	const idsIn = (aisle: Aisle) => items.flatMap((item) => (!item.taken && item.aisle === aisle ? item.id : []));

	return {
		produce: idsIn('produce'),
		chilled: idsIn('chilled'),
		grocery: idsIn('grocery'),
		frozen: idsIn('frozen'),
		other: idsIn('other'),
	};
}

export function ShoppingList({ items, plannedRecipes, prices, catalog }: ShoppingListProps) {
	const { flash } = usePage();
	const household = useHousehold();
	const router = useRouter();
	const [drag, setDrag] = useState<Drag | null>(null);
	const isDragging = drag !== null && drag.droppedOn === null;
	const listedOrder = orderOf(items);
	const order = drag && (isDragging || drag.droppedOn === items) ? drag.order : listedOrder;

	function place(id: string, aisle: Aisle, ids: string[]) {
		const previousId = ids[ids.indexOf(id) - 1] ?? null;

		router.visit(
			{ route: 'shopping.move', routeParams: { household: household.id, id } },
			{
				preserveScroll: true,
				preserveState: true,
				data: { aisle, previousId },
				optimistic: withItemPlaced(id, aisle, previousId),
			},
		);
	}

	/**
	 * An item that changes aisle is told twice: by the one it leaves, then by the one it enters. Nothing is saved on the
	 * way: an item of no known category would take one from every aisle it goes through.
	 */
	function reorder(aisle: Aisle, ids: string[], id: string) {
		setDrag((current) => {
			const held = current?.droppedOn === null ? current : { id, order: listedOrder, droppedOn: null };

			return { ...held, order: { ...held.order, [aisle]: ids } };
		});
	}

	function drop(id: string) {
		if (!isDragging) {
			return;
		}

		const aisle = COLUMNS.flat().find((candidate) => order[candidate].includes(id));

		if (!aisle || order[aisle].indexOf(id) === listedOrder[aisle].indexOf(id)) {
			setDrag(null);

			return;
		}

		setDrag({ id, order, droppedOn: items });
		place(id, aisle, order[aisle]);
	}

	function rowsOf(aisle: Aisle) {
		if (order === listedOrder) {
			return items.filter((item) => item.aisle === aisle);
		}

		return items
			.filter((item) => (item.taken ? item.aisle === aisle : order[aisle].includes(item.id)))
			.toSorted((a, b) => order[aisle].indexOf(a.id) - order[aisle].indexOf(b.id));
	}

	return (
		<div className="flex flex-col gap-8">
			<div data-folded={items.every((item) => item.taken) ? '' : undefined} className="foldable">
				<div className="min-h-0 overflow-clip [overflow-clip-margin:1rem]">
					<Reorder.Board>
						<div
							data-dragging={isDragging ? '' : undefined}
							className="grid grid-cols-1 rounded-[4px_4px_14px_4px] bg-card pb-2 shadow-[0_1px_0_rgb(41_35_30/0.07),0_12px_22px_-14px_rgb(74_55_40/0.55)] md:grid-cols-2"
						>
							{COLUMNS.map((aisles) => (
								<div key={aisles[0]}>
									{aisles.map((aisle) => (
										<ShoppingAisle
											key={aisle}
											aisle={aisle}
											order={order[aisle]}
											onReorder={(ids, id) => reorder(aisle, ids, id)}
										>
											{rowsOf(aisle).map((item) => (
												<ShoppingRow
													key={item.id}
													item={item}
													recipes={plannedRecipes.filter(({ itemIds }) => itemIds.includes(item.id))}
													prices={prices.items.find(({ itemId }) => itemId === item.id)}
													catalog={catalog}
													isJustAdded={flash.listed?.id === item.id}
													isDragged={isDragging && drag.id === item.id}
													onDragStart={() => setDrag({ id: item.id, order: listedOrder, droppedOn: null })}
													onDrop={() => drop(item.id)}
												/>
											))}
										</ShoppingAisle>
									))}
								</div>
							))}
						</div>
					</Reorder.Board>
				</div>
			</div>
			{plannedRecipes.length > 0 && <PlannedRecipes recipes={plannedRecipes} />}
		</div>
	);
}
