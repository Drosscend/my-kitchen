import { Link } from '@adonisjs/inertia/react';
import { Head, usePage } from '@inertiajs/react';
import { ChevronRightIcon, ReceiptTextIcon, SearchIcon, SearchXIcon } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { type Data } from '@generated/data';
import { CatalogSelect } from '~/components/catalog_select';
import { CategoryMark } from '~/components/category_mark';
import { Page } from '~/components/page';
import { PriceDialog } from '~/components/price_dialog';
import { PurchaseViews } from '~/components/purchase_views';
import { ReceiptsToCheck } from '~/components/receipts_to_check';
import { ShoppingHeader } from '~/components/shopping_header';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '~/components/ui/empty';
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group';
import { fitRows } from '~/lib/card_columns';
import { useDateFormat } from '~/lib/dates';
import { type UnitPrice, usePriceFormat } from '~/lib/prices';
import { search } from '~/lib/search';
import { type ReceiptToCheck } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';
import { type InertiaProps } from '~/types';

type PurchasedProduct = Data.Inventory.PurchasedProduct;

type PageProps = InertiaProps<{ products: PurchasedProduct[]; receipts: ReceiptToCheck[] }>;

type ProductSort = 'category' | 'rise' | 'recent';

const LOWEST_PERCENT = -100;

function changeOf({ price }: PurchasedProduct) {
	return price?.percent ?? LOWEST_PERCENT;
}

function sortProducts(products: PurchasedProduct[], sort: ProductSort) {
	switch (sort) {
		case 'category':
			return products;
		case 'rise':
			return products.toSorted((a, b) => changeOf(b) - changeOf(a));
		case 'recent':
			return products.toSorted((a, b) => b.lastPurchase.boughtOn.localeCompare(a.lastPurchase.boughtOn));
	}
}

function LastPrice({ price }: { price: UnitPrice & { percent: number | null } }) {
	const { locale } = usePage().props;
	const { perUnit } = usePriceFormat(price);
	const percent = new Intl.NumberFormat(locale, { style: 'percent', signDisplay: 'exceptZero' });

	return (
		<span className="shrink-0 text-right tabular-nums">
			<b className="block text-base">{perUnit(price.cents)}</b>
			{price.percent ? (
				<span className="block text-muted-foreground">{percent.format(price.percent / 100)}</span>
			) : null}
		</span>
	);
}

function ProductRow({ product, mark }: { product: PurchasedProduct; mark?: ReactNode }) {
	const household = useHousehold();
	const dates = useDateFormat();

	const summary = (
		<>
			{mark}
			<span className="min-w-0 flex-1">
				<span className="block text-base font-semibold">{product.name}</span>
				<span className="block text-muted-foreground">{dates.day(product.lastPurchase.boughtOn)}</span>
			</span>
			{product.price && <LastPrice price={product.price} />}
			<ChevronRightIcon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
		</>
	);

	if (!product.price) {
		return (
			<Link
				route="purchases.show"
				routeParams={{ household: household.id, id: product.lastPurchase.tripId }}
				className="flex min-h-15.5 items-center gap-3 rounded-md py-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
			>
				{summary}
			</Link>
		);
	}

	return (
		<PriceDialog
			product={{ name: product.name, ingredientId: product.ingredientId ?? undefined }}
			trigger={
				<button
					type="button"
					className="flex min-h-15.5 w-full cursor-pointer items-center gap-3 rounded-md py-1.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
				>
					{summary}
				</button>
			}
		/>
	);
}

function ProductsByCategory({ products }: { products: PurchasedProduct[] }) {
	const t = useTranslate();
	const categories = Map.groupBy(products, ({ category }) => category);

	return (
		<div className="card-columns grid-cols-1 gap-x-5.5 lg:grid-cols-2">
			{[...categories].map(([category, bought]) => (
				<div key={category} ref={fitRows} className="pb-5.5">
					<section className="rounded-[14px] border bg-card px-4 pt-4 pb-1 sm:px-6">
						<div className="mb-1 flex items-center gap-3">
							<CategoryMark category={category} className="size-8.5" />
							<h2 className="text-xl">{t(`catalog.categories.${category}`)}</h2>
						</div>
						<ul className="divide-y divide-dashed">
							{bought.map((product) => (
								<li key={product.ingredientId ?? product.name}>
									<ProductRow product={product} />
								</li>
							))}
						</ul>
					</section>
				</div>
			))}
		</div>
	);
}

function ProductList({ products }: { products: PurchasedProduct[] }) {
	return (
		<section className="@container rounded-[14px] border bg-card px-4 py-1 sm:px-6">
			<ul className="grid grid-cols-1 gap-x-12 @3xl:grid-cols-2">
				{products.map((product) => (
					<li
						key={product.ingredientId ?? product.name}
						className="min-w-0 border-dashed not-first:border-t @3xl:nth-2:border-t-0"
					>
						<ProductRow product={product} mark={<CategoryMark category={product.category} className="size-8.5" />} />
					</li>
				))}
			</ul>
		</section>
	);
}

export default function PurchasedProducts({ products, receipts }: PageProps) {
	const t = useTranslate();
	const { tracksPrices } = useInventorySettings();
	const [query, setQuery] = useState('');
	const [sort, setSort] = useState<ProductSort>('category');
	const sorts: ProductSort[] = tracksPrices ? ['category', 'rise', 'recent'] : ['category', 'recent'];

	const found = sortProducts(
		search(products, query, ({ name }) => [name]),
		sort,
	);

	const isGrouped = sort === 'category' && query.trim() === '';

	return (
		<>
			<Head title={t('spending.views.products')} />
			<Page>
				<ShoppingHeader current="purchases" receiptCount={receipts.length} />
				<ReceiptsToCheck receipts={receipts} />
				<PurchaseViews current="products" />
				{products.length > 0 && (
					<div className="mb-5 flex gap-2 sm:grid sm:grid-cols-[minmax(0,1fr)_13rem] lg:max-w-2xl">
						<InputGroup className="flex-1 bg-card">
							<InputGroupAddon align="inline-start">
								<SearchIcon />
							</InputGroupAddon>
							<InputGroupInput
								type="search"
								aria-label={t('spending.search')}
								placeholder={t('common.search')}
								value={query}
								onChange={(event) => setQuery(event.target.value)}
							/>
						</InputGroup>
						<CatalogSelect
							options={sorts.map((value) => ({ value, label: t(`spending.sort.${value}`) }))}
							value={sort}
							ariaLabel={t('common.sort')}
							triggerClassName="w-44 shrink-0 bg-card sm:w-full"
							onValueChange={setSort}
						/>
					</div>
				)}
				{found.length === 0 && (
					<Empty className="rounded-[14px] border bg-card">
						<EmptyHeader>
							<EmptyMedia variant="icon">{products.length > 0 ? <SearchXIcon /> : <ReceiptTextIcon />}</EmptyMedia>
							<EmptyTitle>{t(products.length > 0 ? 'spending.no_match' : 'spending.no_purchase')}</EmptyTitle>
						</EmptyHeader>
					</Empty>
				)}
				{found.length > 0 && (isGrouped ? <ProductsByCategory products={found} /> : <ProductList products={found} />)}
			</Page>
		</>
	);
}
