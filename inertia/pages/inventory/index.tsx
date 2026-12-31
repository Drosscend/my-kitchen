import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { AddIngredientDialog } from '~/components/add_ingredient_dialog';
import { IngredientDialog } from '~/components/ingredient_dialog';
import { InventoryList } from '~/components/inventory_list';
import { InventoryToolbar } from '~/components/inventory_toolbar';
import { Page, PageHeader } from '~/components/page';
import { UrgentShelf } from '~/components/urgent_shelf';
import { WelcomeDialog } from '~/components/welcome_dialog';
import { type Catalog, type CommonProduct, type Ingredient } from '~/lib/catalog';
import { useTranslate } from '~/lib/translate';
import { useInventoryFilter } from '~/lib/use_inventory_filter';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	ingredients: Ingredient[];
	catalog: Catalog;
	commonProducts: CommonProduct[];
	showWelcome: boolean;
}>;

export default function Inventory({ ingredients, catalog, commonProducts, showWelcome }: PageProps) {
	const t = useTranslate();
	const { url } = usePage();

	const { filters, sort, filtered, hasActiveFilters, updateFilters, setSort, resetFilters } =
		useInventoryFilter(ingredients);

	const [adding, setAdding] = useState(false);
	const [linkedId] = useState(() => new URLSearchParams(url.split('?')[1]).get('ingredient'));
	const [isLinkedOpen, setLinkedOpen] = useState(true);
	const linked = ingredients.find(({ id }) => id === linkedId);

	return (
		<>
			<Head title={t('inventory.title')} />
			<Page>
				<PageHeader
					title={t('inventory.title')}
					meta={
						filtered.length === ingredients.length
							? t('inventory.count', { count: ingredients.length })
							: t('common.filtered_count', { shown: filtered.length, total: ingredients.length })
					}
					actions={
						<AddIngredientDialog
							ingredients={ingredients}
							catalog={catalog}
							commonProducts={commonProducts}
							open={adding}
							onOpenChange={setAdding}
						/>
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
						showsPrices={ingredients.some(({ price }) => price !== null)}
						total={ingredients.length}
						catalog={catalog}
						onAdd={() => setAdding(true)}
					/>
				</div>

				{linked && (
					<IngredientDialog ingredient={linked} catalog={catalog} open={isLinkedOpen} onOpenChange={setLinkedOpen} />
				)}
				<WelcomeDialog defaultOpen={showWelcome} onAddIngredient={() => setAdding(true)} />
			</Page>
		</>
	);
}
