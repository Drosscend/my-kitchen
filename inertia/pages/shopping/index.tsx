import { Link } from '@adonisjs/inertia/react';
import { Head, usePage } from '@inertiajs/react';
import { ReceiptTextIcon, ShoppingBasketIcon } from 'lucide-react';
import { AddItemForm } from '~/components/add_item_form';
import { Basket } from '~/components/basket';
import { Page } from '~/components/page';
import { PurchasesStored } from '~/components/purchases_stored';
import { ReceiptsToCheck } from '~/components/receipts_to_check';
import { ScanReceipt } from '~/components/scan_receipt';
import { ShoppingList } from '~/components/shopping_list';
import { Button } from '~/components/ui/button';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '~/components/ui/empty';
import { type Catalog, type CommonProduct } from '~/lib/catalog';
import { useMoneyFormat } from '~/lib/money';
import { type ShoppingPrices } from '~/lib/prices';
import {
	type PantryProduct,
	type PlannedRecipe,
	type ReceiptToCheck,
	type InventorySettings,
	type ShoppingItem,
} from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	items: ShoppingItem[];
	plannedRecipes: PlannedRecipe[];
	settings: InventorySettings;
	shops: string[];
	canScan: boolean;
	receipts: ReceiptToCheck[];
	prices: ShoppingPrices;
	pantry: PantryProduct[];
	commonProducts: CommonProduct[];
	catalog: Catalog;
}>;

function ShoppingEstimate({ estimate }: { estimate: NonNullable<ShoppingPrices['estimate']> }) {
	const t = useTranslate();
	const { rounded } = useMoneyFormat(estimate.currency);

	return (
		<>
			{' · '}
			<b className="text-foreground">
				{t(estimate.isPartial ? 'prices.partial_estimate' : 'prices.estimate', {
					amount: rounded(estimate.cents),
					count: estimate.pricedCount,
				})}
			</b>
		</>
	);
}

export default function Shopping({
	items,
	plannedRecipes,
	settings,
	shops,
	canScan,
	receipts,
	prices,
	pantry,
	commonProducts,
	catalog,
}: PageProps) {
	const t = useTranslate();
	const household = useHousehold();
	const { flash } = usePage();
	const toBuy = items.filter((item) => !item.taken).length;

	return (
		<>
			<Head title={t('shopping.title')} />
			<Page>
				<div className="mb-7 flex flex-col gap-5 sm:mb-9 lg:flex-row lg:items-end lg:justify-between">
					<div className="flex items-center justify-between gap-3">
						<div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
							<h1 className="text-4xl leading-none sm:text-[44px]">{t('shopping.title')}</h1>
							{toBuy > 0 && (
								<span className="text-sm text-muted-foreground tabular-nums">
									{t('shopping.to_buy_count', { count: toBuy })}
									{prices.estimate && <ShoppingEstimate estimate={prices.estimate} />}
								</span>
							)}
						</div>
						<div className="flex shrink-0 gap-2">
							{canScan && items.length > 0 && (
								<ScanReceipt variant="outline" size="lg" className="bg-card max-lg:hidden" />
							)}
							<Button
								variant="outline"
								size="lg"
								className="bg-card"
								render={<Link route="spending.show" routeParams={{ household: household.id }} />}
							>
								<ReceiptTextIcon data-icon="inline-start" />
								{t('spending.my_purchases')}
							</Button>
						</div>
					</div>
					<AddItemForm items={items} pantry={pantry} commonProducts={commonProducts} />
				</div>

				<ReceiptsToCheck receipts={receipts} />

				{flash.purchased && (
					<PurchasesStored
						key={flash.purchased.payment ? 'paid' : flash.purchased.tripId}
						purchased={flash.purchased}
						settings={settings}
						shops={shops}
					/>
				)}

				{toBuy === 0 && !flash.purchased && (
					<Empty className="rounded-xl border bg-card">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<ShoppingBasketIcon />
							</EmptyMedia>
							<EmptyTitle>{items.length > 0 ? t('shopping.all_in_basket') : t('shopping.empty')}</EmptyTitle>
						</EmptyHeader>
						{canScan && items.length === 0 && <ScanReceipt size="lg" className="h-12 px-6 text-base" />}
					</Empty>
				)}

				<div
					data-basket={items.length > toBuy ? '' : undefined}
					data-listed={items.length > 0 ? '' : undefined}
					className="grid grid-cols-1 items-start gap-x-6 gap-y-8 pt-1 data-listed:pb-24 lg:data-basket:grid-cols-[minmax(0,1fr)_22rem] lg:data-listed:pb-0"
				>
					<ShoppingList items={items} plannedRecipes={plannedRecipes} prices={prices} catalog={catalog} />
					<Basket items={items} catalog={catalog} canScan={canScan} />
				</div>
			</Page>
		</>
	);
}
