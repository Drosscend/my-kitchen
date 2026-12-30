import { usePage } from '@inertiajs/react';
import { PlannedRecipes } from '~/components/planned_recipes';
import { ShoppingRow } from '~/components/shopping_row';
import { fitRows } from '~/lib/card_columns';
import { type Catalog } from '~/lib/catalog';
import { type ShoppingPrices } from '~/lib/prices';
import { type PlannedRecipe, type ShoppingItem } from '~/lib/shopping_types';
import { type Swatch } from '~/lib/swatch';
import { useTranslate } from '~/lib/translate';

const AISLE_SWATCHES = {
	produce: 'sage',
	chilled: 'cornflower',
	grocery: 'mustard',
	frozen: 'cornflower',
	other: 'neutral',
} satisfies Record<ShoppingItem['aisle'], Swatch>;

interface ShoppingListProps {
	items: ShoppingItem[];
	plannedRecipes: PlannedRecipe[];
	prices: ShoppingPrices;
	catalog: Catalog;
}

export function ShoppingList({ items, plannedRecipes, prices, catalog }: ShoppingListProps) {
	const { flash } = usePage();
	const t = useTranslate();
	const aisles = Map.groupBy(items, (item) => item.aisle);

	return (
		<div className="card-columns grid-cols-1 gap-x-6 md:grid-cols-2 lg:in-data-basket:grid-cols-1 xl:grid-cols-3 xl:in-data-basket:grid-cols-2">
			{[...aisles].map(([aisle, aisleItems]) => (
				<div
					key={aisle}
					ref={fitRows}
					data-folded={aisleItems.every((item) => item.taken) ? '' : undefined}
					className="foldable pb-8"
				>
					<div className="min-h-0 overflow-clip [overflow-clip-margin:1.5rem]">
						<section
							data-swatch={AISLE_SWATCHES[aisle]}
							className="relative rounded-[4px_4px_14px_4px] bg-card px-4 pt-5 pb-2 shadow-[0_1px_0_rgb(41_35_30/0.07),0_12px_22px_-14px_rgb(74_55_40/0.55)] sm:px-5"
						>
							<span aria-hidden className="absolute -top-2.25 left-1/2 size-5 -translate-x-1/2 magnet" />
							<h2 className="mb-1 text-xl">{t(`catalog.aisles.${aisle}`)}</h2>
							<div className="-mx-2 overflow-hidden">
								<ul className="-mt-px">
									{aisleItems.map((item) => (
										<ShoppingRow
											key={item.id}
											item={item}
											recipes={plannedRecipes.filter(({ itemIds }) => itemIds.includes(item.id))}
											prices={prices.items.find(({ itemId }) => itemId === item.id)}
											catalog={catalog}
											isJustAdded={flash.listed?.id === item.id}
										/>
									))}
								</ul>
							</div>
						</section>
					</div>
				</div>
			))}
			{plannedRecipes.length > 0 && (
				<div ref={fitRows} className="pb-8">
					<PlannedRecipes recipes={plannedRecipes} />
				</div>
			)}
		</div>
	);
}
