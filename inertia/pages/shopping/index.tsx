import { Head, usePage } from '@inertiajs/react';
import { ShoppingBasketIcon } from 'lucide-react';
import { AddItemForm } from '~/components/add_item_form';
import { Basket } from '~/components/basket';
import { Page } from '~/components/page';
import { PurchasesStored } from '~/components/purchases_stored';
import { ShoppingList } from '~/components/shopping_list';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '~/components/ui/empty';
import { type Catalog, type CommonProduct } from '~/lib/catalog';
import { type PantryProduct, type PlannedRecipe, type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	items: ShoppingItem[];
	plannedRecipes: PlannedRecipe[];
	pantry: PantryProduct[];
	commonProducts: CommonProduct[];
	catalog: Catalog;
}>;

export default function Shopping({ items, plannedRecipes, pantry, commonProducts, catalog }: PageProps) {
	const t = useTranslate();
	const { flash } = usePage();
	const toBuy = items.filter((item) => !item.taken).length;

	return (
		<>
			<Head title={t('shopping.title')} />
			<Page>
				<div className="mb-7 flex flex-col gap-5 sm:mb-9 lg:flex-row lg:items-end lg:justify-between">
					<div className="flex min-w-0 items-baseline gap-3">
						<h1 className="text-4xl leading-none sm:text-[44px]">{t('shopping.title')}</h1>
						{toBuy > 0 && (
							<span className="text-sm text-muted-foreground tabular-nums">
								{t('shopping.to_buy_count', { count: toBuy })}
							</span>
						)}
					</div>
					<AddItemForm items={items} pantry={pantry} commonProducts={commonProducts} />
				</div>

				{flash.purchased && <PurchasesStored count={flash.purchased.count} />}

				{toBuy === 0 && !flash.purchased && (
					<Empty className="rounded-xl border bg-card">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<ShoppingBasketIcon />
							</EmptyMedia>
							<EmptyTitle>{items.length > 0 ? t('shopping.all_in_basket') : t('shopping.empty')}</EmptyTitle>
						</EmptyHeader>
					</Empty>
				)}

				<div
					data-basket={items.length > toBuy ? '' : undefined}
					data-listed={items.length > 0 ? '' : undefined}
					className="grid grid-cols-1 items-start gap-x-6 gap-y-8 pt-1 data-listed:pb-24 lg:data-basket:grid-cols-[minmax(0,1fr)_22rem] lg:data-listed:pb-0"
				>
					<ShoppingList items={items} plannedRecipes={plannedRecipes} catalog={catalog} />
					<Basket items={items} catalog={catalog} />
				</div>
			</Page>
		</>
	);
}
