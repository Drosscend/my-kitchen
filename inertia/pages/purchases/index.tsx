import { Link, useRouter } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { ArrowLeftIcon, ReceiptTextIcon, SearchIcon, SearchXIcon, TrendingUpIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { type Data } from '@generated/data';
import { CategoryMark } from '~/components/category_mark';
import { Page, PageHeader } from '~/components/page';
import { PriceDialog } from '~/components/price_dialog';
import { ReceiptsToCheck } from '~/components/receipts_to_check';
import { ScanReceipt } from '~/components/scan_receipt';
import { ShopMark } from '~/components/shop_mark';
import { TripList } from '~/components/trip_list';
import { Button } from '~/components/ui/button';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '~/components/ui/empty';
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group';
import { fitRows } from '~/lib/card_columns';
import { useDateFormat } from '~/lib/dates';
import { useMoneyFormat } from '~/lib/money';
import { useQuantityFormat } from '~/lib/quantities';
import { type ReceiptToCheck } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	search: string;
	months: Data.Inventory.TripMonth[];
	products: Data.Inventory.PurchasedProduct[];
	canScan: boolean;
	receipts: ReceiptToCheck[];
}>;

const SEARCH_DELAY_MS = 250;

function PurchaseSearch({ search }: { search: string }) {
	const t = useTranslate();
	const household = useHousehold();
	const router = useRouter();
	const [value, setValue] = useState(search);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

	function searchFor(text: string) {
		setValue(text);
		clearTimeout(timer.current);

		timer.current = setTimeout(
			() =>
				router.visit(
					{ route: 'purchases.index', routeParams: { household: household.id } },
					{
						data: text.trim() ? { search: text } : {},
						only: ['products', 'search'],
						replace: true,
						preserveScroll: true,
						preserveState: true,
					},
				),
			SEARCH_DELAY_MS,
		);
	}

	return (
		<InputGroup className="mb-6 h-11 max-w-xl bg-card">
			<InputGroupAddon align="inline-start">
				<SearchIcon />
			</InputGroupAddon>
			<InputGroupInput
				type="search"
				maxLength={100}
				aria-label={t('spending.search')}
				placeholder={t('spending.search')}
				value={value}
				onChange={(event) => searchFor(event.target.value)}
			/>
		</InputGroup>
	);
}

interface PurchasedProductCardProps {
	product: Data.Inventory.PurchasedProduct;
}

function PurchasedProductCard({ product }: PurchasedProductCardProps) {
	const t = useTranslate();
	const household = useHousehold();
	const dates = useDateFormat();
	const quantities = useQuantityFormat();
	const settings = useInventorySettings();
	const { money } = useMoneyFormat(settings.currency);
	const hasPrice = settings.tracksPrices && product.purchases.some(({ price }) => price !== null);

	return (
		<section className="rounded-[14px] border bg-card px-4 pt-4 pb-1 sm:px-6">
			<div className="mb-1 flex items-center gap-3">
				<CategoryMark category={product.category} className="size-8.5" />
				<div className="min-w-0 flex-1">
					<h2 className="truncate text-xl">{product.name}</h2>
					<p className="text-muted-foreground">{t('spending.purchase_count', { count: product.purchases.length })}</p>
				</div>
				{hasPrice && (
					<PriceDialog
						product={{ name: product.name }}
						trigger={
							<Button variant="outline" className="shrink-0">
								<TrendingUpIcon data-icon="inline-start" />
								{t('prices.see')}
							</Button>
						}
					/>
				)}
			</div>
			<ul className="divide-y divide-dashed">
				{product.purchases.map((purchase, index) => (
					<li key={`${purchase.tripId}-${index}`}>
						<Link
							route="purchases.show"
							routeParams={{ household: household.id, id: purchase.tripId }}
							className="flex min-h-13 items-center gap-3 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
						>
							<ShopMark shop={purchase.shop} className="size-8.5" />
							<span className="min-w-0 flex-1">
								<span className="block truncate text-base font-semibold">
									{purchase.shop ?? t('spending.some_shop')}
								</span>
								<span className="block truncate text-muted-foreground">
									{[dates.day(purchase.boughtOn), purchase.amount && quantities.toBuy(purchase.amount)]
										.filter(Boolean)
										.join(' · ')}
								</span>
							</span>
							{settings.tracksPrices && purchase.price !== null && (
								<span className="shrink-0 text-base font-bold tabular-nums">{money(purchase.price)}</span>
							)}
						</Link>
					</li>
				))}
			</ul>
		</section>
	);
}

export default function Purchases({ search, months, products, canScan, receipts }: PageProps) {
	const t = useTranslate();
	const household = useHousehold();
	const dates = useDateFormat();
	const settings = useInventorySettings();
	const { money } = useMoneyFormat(settings.currency);
	const isSearching = search.trim() !== '';
	const isEmpty = isSearching ? products.length === 0 : months.length === 0;

	return (
		<>
			<Head title={t('spending.my_purchases')} />
			<Page>
				<Button
					variant="ghost"
					className="-mt-2 mb-4 -ml-2.5 text-muted-foreground"
					render={<Link route="spending.show" routeParams={{ household: household.id }} />}
				>
					<ArrowLeftIcon data-icon="inline-start" />
					{t('spending.by_month')}
				</Button>
				<PageHeader title={t('spending.my_purchases')} actions={canScan && <ScanReceipt size="lg" />} />
				<ReceiptsToCheck receipts={receipts} />
				<PurchaseSearch search={search} />
				{isEmpty && (
					<Empty className="rounded-[14px] border bg-card">
						<EmptyHeader>
							<EmptyMedia variant="icon">{isSearching ? <SearchXIcon /> : <ReceiptTextIcon />}</EmptyMedia>
							<EmptyTitle>{t(isSearching ? 'spending.no_match' : 'spending.no_purchase')}</EmptyTitle>
						</EmptyHeader>
					</Empty>
				)}
				{isSearching ? (
					<div className="card-columns grid-cols-1 gap-x-5.5 lg:grid-cols-2">
						{products.map((product) => (
							<div key={product.name} ref={fitRows} className="pb-5.5">
								<PurchasedProductCard product={product} />
							</div>
						))}
					</div>
				) : (
					<div className="flex flex-col gap-5.5">
						{months.map(({ month, total, trips }) => (
							<section key={month} className="rounded-[14px] border bg-card px-4 pt-4 pb-1 sm:px-6">
								<div className="flex items-baseline justify-between gap-3">
									<h2 className="text-xl">{dates.month(month)}</h2>
									{settings.tracksPrices && total > 0 && <b className="text-[17px] tabular-nums">{money(total)}</b>}
								</div>
								<TripList trips={trips} />
							</section>
						))}
					</div>
				)}
			</Page>
		</>
	);
}
