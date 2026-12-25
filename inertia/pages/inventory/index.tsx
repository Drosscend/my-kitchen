import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { plural } from '#core/text';
import { AddIngredientDialog } from '~/components/add_ingredient_dialog';
import { CopyPantryButton } from '~/components/copy_pantry_button';
import { InventoryList } from '~/components/inventory_list';
import { InventoryToolbar } from '~/components/inventory_toolbar';
import { Page, PageHeader } from '~/components/page';
import { UrgentShelf } from '~/components/urgent_shelf';
import { WelcomeDialog } from '~/components/welcome_dialog';
import { type Catalog, type CommonProduct, type Ingredient } from '~/lib/catalog';
import { useInventoryFilter } from '~/lib/use_inventory_filter';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	ingredients: Ingredient[];
	catalog: Catalog;
	commonProducts: CommonProduct[];
	showWelcome: boolean;
}>;

export default function Inventory({ ingredients, catalog, commonProducts, showWelcome }: PageProps) {
	const { filters, sort, filtered, hasActiveFilters, updateFilters, setSort, resetFilters } =
		useInventoryFilter(ingredients);

	const [adding, setAdding] = useState(false);

	return (
		<>
			<Head title="Inventaire" />
			<Page>
				<PageHeader
					title="Inventaire"
					meta={
						filtered.length === ingredients.length
							? plural(ingredients.length, 'ingrédient')
							: `${filtered.length} sur ${ingredients.length}`
					}
					actions={
						<>
							<CopyPantryButton disabled={ingredients.length === 0} />
							<AddIngredientDialog
								ingredients={ingredients}
								catalog={catalog}
								commonProducts={commonProducts}
								open={adding}
								onOpenChange={setAdding}
							/>
						</>
					}
				/>

				<UrgentShelf ingredients={ingredients} catalog={catalog} />

				<div className="flex flex-col gap-4">
					{ingredients.length > 0 && (
						<InventoryToolbar
							ingredients={ingredients}
							catalog={catalog}
							filters={filters}
							sort={sort}
							hasActiveFilters={hasActiveFilters}
							onUpdateFilters={updateFilters}
							onSort={setSort}
							onResetFilters={resetFilters}
						/>
					)}
					<InventoryList
						ingredients={filtered}
						total={ingredients.length}
						catalog={catalog}
						onAdd={() => setAdding(true)}
					/>
				</div>

				<WelcomeDialog defaultOpen={showWelcome} onAddIngredient={() => setAdding(true)} />
			</Page>
		</>
	);
}
