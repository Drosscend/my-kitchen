import { Head, useRemember, usePage } from '@inertiajs/react';
import { ShoppingBasketIcon } from 'lucide-react';
import { AddItemForm } from '~/components/add_item_form';
import { Basket } from '~/components/basket';
import { Page } from '~/components/page';
import { PurchasesStored } from '~/components/purchases_stored';
import { ScanReceipt } from '~/components/scan_receipt';
import { ShopMenu, ShopToggles } from '~/components/shop_picker';
import { ShopView } from '~/components/shop_view';
import { ShoppingHeader } from '~/components/shopping_header';
import { ShoppingList } from '~/components/shopping_list';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '~/components/ui/empty';
import { type Catalog, type CommonProduct } from '~/lib/catalog';
import { useMoneyFormat } from '~/lib/money';
import { type ShoppingPrices } from '~/lib/prices';
import { type PantryProduct, type PlannedRecipe, type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	items: ShoppingItem[];
	plannedRecipes: PlannedRecipe[];
	shops: string[];
	canScan: boolean;
	receiptCount: number;
	prices: ShoppingPrices;
	pantry: PantryProduct[];
	commonProducts: CommonProduct[];
	catalog: Catalog;
}>;

function estimateKey({ isCompared, isPartial }: NonNullable<ShoppingPrices['estimate']>) {
	if (isCompared) {
		return isPartial ? 'prices.partial_best_estimate' : 'prices.best_estimate';
	}

	return isPartial ? 'prices.partial_estimate' : 'prices.estimate';
}

function ShoppingEstimate({ estimate }: { estimate: NonNullable<ShoppingPrices['estimate']> }) {
	const t = useTranslate();
	const { rounded } = useMoneyFormat(estimate.currency);

	return (
		<>
			{' · '}
			<b className="text-foreground">
				{t(estimateKey(estimate), { amount: rounded(estimate.cents), count: estimate.pricedCount })}
			</b>
		</>
	);
}

export default function Shopping({
	items,
	plannedRecipes,
	shops,
	canScan,
	receiptCount,
	prices,
	pantry,
	commonProducts,
	catalog,
}: PageProps) {
	const t = useTranslate();
	const { flash } = usePage();
	const [chosenShop, setChosenShop] = useRemember<string | null>(null, 'shop');
	const shop = prices.shops.find((candidate) => candidate.shop === chosenShop);
	const toBuy = items.filter((item) => !item.taken).length;

	const picker = {
		shops: prices.shops.map((candidate) => candidate.shop),
		shop: shop?.shop ?? null,
		onChange: setChosenShop,
	};

	return (
		<>
			<Head title={t('shopping.title')} />
			<Page>
				<ShoppingHeader current="list" receiptCount={receiptCount}>
					<div className="flex gap-2">
						<AddItemForm items={items} pantry={pantry} commonProducts={commonProducts} />
						{prices.shops.length > 0 && <ShopMenu {...picker} />}
					</div>
				</ShoppingHeader>
				{prices.shops.length > 0 && <ShopToggles {...picker} />}

				{flash.purchased && (
					<PurchasesStored
						key={flash.purchased.payment ? 'paid' : flash.purchased.tripId}
						purchased={flash.purchased}
						shops={shops}
					/>
				)}

				{items.length === 0 && !flash.purchased && (
					<Empty className="mb-6 rounded-xl border bg-card">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<ShoppingBasketIcon />
							</EmptyMedia>
							<EmptyTitle>{t('shopping.empty')}</EmptyTitle>
						</EmptyHeader>
						{canScan && <ScanReceipt size="lg" className="h-12 px-6 text-base" />}
					</Empty>
				)}

				<div data-listed={items.length > 0 ? '' : undefined} className="data-listed:pb-24">
					{shop ? (
						<ShopView
							key={shop.shop}
							shop={shop}
							items={items}
							plannedRecipes={plannedRecipes}
							prices={prices}
							catalog={catalog}
						/>
					) : (
						<>
							{items.length > 0 && (
								<p className="mb-7 text-[15px] text-muted-foreground tabular-nums max-sm:mb-2 max-sm:min-h-[2lh]">
									{toBuy > 0 ? t('shopping.to_buy_count', { count: toBuy }) : t('shopping.all_in_basket')}
									{prices.estimate && <ShoppingEstimate estimate={prices.estimate} />}
								</p>
							)}
							<ShoppingList items={items} plannedRecipes={plannedRecipes} prices={prices} catalog={catalog} />
						</>
					)}
				</div>
				{items.length > 0 && <Basket items={items} catalog={catalog} canScan={canScan} />}
			</Page>
		</>
	);
}
