import { Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { ChevronRightIcon, ReceiptTextIcon, SearchIcon, SearchXIcon } from 'lucide-react';
import { useState } from 'react';
import { type Data } from '@generated/data';
import { CategoryMark } from '~/components/category_mark';
import { Page } from '~/components/page';
import { PriceDialog } from '~/components/price_dialog';
import { PurchaseViews } from '~/components/purchase_views';
import { ReceiptsToCheck } from '~/components/receipts_to_check';
import { ShoppingHeader } from '~/components/shopping_header';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '~/components/ui/empty';
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group';
import { useDateFormat } from '~/lib/dates';
import { useMoneyFormat } from '~/lib/money';
import { type UnitPrice, usePriceFormat } from '~/lib/prices';
import { search } from '~/lib/search';
import { type ReceiptToCheck } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { type InertiaProps } from '~/types';

type PurchasedProduct = Data.Inventory.PurchasedProduct;

type PageProps = InertiaProps<{ products: PurchasedProduct[]; receipts: ReceiptToCheck[] }>;

function ProductSummary({ product }: { product: PurchasedProduct }) {
	const dates = useDateFormat();

	return (
		<>
			<CategoryMark category={product.category} className="size-8.5" />
			<span className="min-w-0 flex-1">
				<span className="block text-base font-semibold">{product.name}</span>
				<span className="block text-muted-foreground">{dates.day(product.lastPurchase.boughtOn)}</span>
			</span>
		</>
	);
}

function LastPrice({ price }: { price: UnitPrice & { change: number | null } }) {
	const { perUnit } = usePriceFormat(price);
	const { change } = useMoneyFormat(price.currency);

	return (
		<span className="shrink-0 text-right tabular-nums">
			<b className="block text-base">{perUnit(price.cents)}</b>
			{price.change ? <span className="block text-muted-foreground">{change(price.change)}</span> : null}
		</span>
	);
}

function ProductRow({ product }: { product: PurchasedProduct }) {
	const household = useHousehold();

	if (!product.price) {
		return (
			<Link
				route="purchases.show"
				routeParams={{ household: household.id, id: product.lastPurchase.tripId }}
				className="flex min-h-15.5 items-center gap-3 rounded-md py-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
			>
				<ProductSummary product={product} />
				<ChevronRightIcon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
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
					<ProductSummary product={product} />
					<LastPrice price={product.price} />
					<ChevronRightIcon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
				</button>
			}
		/>
	);
}

export default function PurchasedProducts({ products, receipts }: PageProps) {
	const t = useTranslate();
	const [query, setQuery] = useState('');
	const found = search(products, query, ({ name }) => [name]);

	return (
		<>
			<Head title={t('spending.views.products')} />
			<Page>
				<ShoppingHeader current="purchases" receiptCount={receipts.length} />
				<ReceiptsToCheck receipts={receipts} />
				<PurchaseViews current="products" />
				{products.length > 0 && (
					<InputGroup className="mb-5 h-11 max-w-xl bg-card">
						<InputGroupAddon align="inline-start">
							<SearchIcon />
						</InputGroupAddon>
						<InputGroupInput
							type="search"
							aria-label={t('spending.search')}
							placeholder={t('spending.search')}
							value={query}
							onChange={(event) => setQuery(event.target.value)}
						/>
					</InputGroup>
				)}
				{found.length > 0 ? (
					<section className="@container rounded-[14px] border bg-card px-4 py-1 sm:px-6">
						<ul className="grid grid-cols-1 gap-x-12 @3xl:grid-cols-2">
							{found.map((product) => (
								<li
									key={product.ingredientId ?? product.name}
									className="min-w-0 border-dashed not-first:border-t @3xl:nth-2:border-t-0"
								>
									<ProductRow product={product} />
								</li>
							))}
						</ul>
					</section>
				) : (
					<Empty className="rounded-[14px] border bg-card">
						<EmptyHeader>
							<EmptyMedia variant="icon">{products.length > 0 ? <SearchXIcon /> : <ReceiptTextIcon />}</EmptyMedia>
							<EmptyTitle>{t(products.length > 0 ? 'spending.no_match' : 'spending.no_purchase')}</EmptyTitle>
						</EmptyHeader>
					</Empty>
				)}
			</Page>
		</>
	);
}
