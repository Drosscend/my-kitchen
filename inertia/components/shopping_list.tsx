import { PlannedRecipes } from '~/components/planned_recipes';
import { ShoppingAisle } from '~/components/shopping_aisle';
import { fitRows } from '~/lib/card_columns';
import { type Catalog } from '~/lib/catalog';
import { type ShoppingPrices } from '~/lib/prices';
import { type PlannedRecipe, type ShoppingItem } from '~/lib/shopping_types';

interface ShoppingListProps {
	items: ShoppingItem[];
	plannedRecipes: PlannedRecipe[];
	prices: ShoppingPrices;
	catalog: Catalog;
}

export function ShoppingList({ items, plannedRecipes, prices, catalog }: ShoppingListProps) {
	const aisles = Map.groupBy(items, (item) => item.aisle);

	return (
		<div className="card-columns grid-cols-1 gap-x-6 md:grid-cols-2 lg:in-data-basket:grid-cols-1 xl:grid-cols-3 xl:in-data-basket:grid-cols-2">
			{[...aisles].map(([aisle, aisleItems]) => (
				<ShoppingAisle
					key={aisle}
					aisle={aisle}
					items={aisleItems}
					plannedRecipes={plannedRecipes}
					prices={prices}
					catalog={catalog}
				/>
			))}
			{plannedRecipes.length > 0 && (
				<div ref={fitRows} className="pb-8">
					<PlannedRecipes recipes={plannedRecipes} />
				</div>
			)}
		</div>
	);
}
