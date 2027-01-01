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
import { usePressedStock } from '~/lib/stock_presses';
import { useTranslate } from '~/lib/translate';
import { useInventoryFilter } from '~/lib/use_inventory_filter';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	ingredients: Ingredient[];
	catalog: Catalog;
	commonProducts: CommonProduct[];
	showWelcome: boolean;
}>;

export default function Inventory({ ingredients: stored, catalog, commonProducts, showWelcome }: PageProps) {
	const t = useTranslate();
	const { url } = usePage();
	const ingredients = usePressedStock(stored);

	const { filters, sort, filtered, hasActiveFilters, updateFilters, sortBy, resetFilters } =
		useInventoryFilter(ingredients);

	const showsPrices = ingredients.some(({ price }) => price !== null);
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
							showsPrices={showsPrices}
							catalog={catalog}
							filters={filters}
							sort={sort.field}
							hasActiveFilters={hasActiveFilters}
							onUpdateFilters={updateFilters}
							onSort={sortBy}
							onResetFilters={resetFilters}
						/>
					)}
					<InventoryList
						ingredients={filtered}
						sort={sort}
						onSort={sortBy}
						showsPrices={showsPrices}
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
