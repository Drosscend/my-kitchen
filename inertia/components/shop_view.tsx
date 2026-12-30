import { useRouter } from '@adonisjs/inertia/react';
import { PlusIcon } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { CategoryMark } from '~/components/category_mark';
import { ShopMark } from '~/components/shop_mark';
import { LineEnd, ShoppingLine, type ShoppingLineProps } from '~/components/shopping_line';
import { Stamp } from '~/components/stamp';
import { Button } from '~/components/ui/button';
import { AISLE_SWATCHES } from '~/lib/aisles';
import { type Catalog } from '~/lib/catalog';
import { useDateFormat } from '~/lib/dates';
import { useMoneyFormat } from '~/lib/money';
import { type ShoppingPrices, usePriceFormat } from '~/lib/prices';
import { useQuantityFormat } from '~/lib/quantities';
import { type PlannedRecipe, type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';

type Shop = ShoppingPrices['shops'][number];

const PARTS = ['here', 'elsewhere', 'deals'] as const;

type Part = (typeof PARTS)[number];

function HereLine({ shop, ...line }: Omit<ShoppingLineProps, 'isCompact' | 'children'> & { shop: Shop }) {
	const t = useTranslate();
	const { item, prices } = line;
	const here = prices?.shops.find((candidate) => candidate.shop === shop.shop);

	return (
		<ShoppingLine {...line} isCompact>
			{prices && here ? (
				<PriceHere prices={prices} cents={here.cents} isBest={shop.bestItemIds.includes(item.id)} />
			) : (
				<span className="shrink-0 text-sm text-muted-foreground">{t('shopping.shops.unknown_price')}</span>
			)}
		</ShoppingLine>
	);
}

function PriceHere({
	prices,
	cents,
	isBest,
}: {
	prices: ShoppingPrices['items'][number];
	cents: number;
	isBest: boolean;
}) {
	const { perUnit } = usePriceFormat(prices);

	return (
		<span
			data-best={isBest ? '' : undefined}
			className="shrink-0 text-[15px] tabular-nums data-best:font-bold data-best:text-sage-foreground"
		>
			{perUnit(cents)}
		</span>
	);
}

function PriceElsewhere({ prices, shop }: { prices: ShoppingPrices['items'][number]; shop: string }) {
	const t = useTranslate();
	const { money, perUnit } = usePriceFormat(prices);
	const [best] = prices.shops;
	const here = prices.shops.find((candidate) => candidate.shop === shop);

	return (
		<LineEnd
			detail={
				here
					? t('shopping.shops.beside_here', { price: money(best.cents), here: perUnit(here.cents) })
					: perUnit(best.cents)
			}
		>
			<ShopMark shop={best.shop} className="size-5 rounded-md" />
			<span className="truncate">{best.shop}</span>
		</LineEnd>
	);
}

function DealRow({ deal }: { deal: Shop['deals'][number] }) {
	const t = useTranslate();
	const household = useHousehold();
	const router = useRouter();
	const dates = useDateFormat();
	const quantities = useQuantityFormat();
	const { money, perUnit } = usePriceFormat(deal);
	const stock = quantities.inStock(deal.stock);

	return (
		<li className="flex min-h-17 items-center gap-3 py-2">
			<CategoryMark category={deal.category} className="size-8.5" />
			<div className="min-w-0 flex-1">
				<span className="block text-base leading-snug font-semibold">{deal.name}</span>
				<span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
					{deal.stock.quantity === 0 && <Stamp tone="expired">{t('inventory.out_of_stock')}</Stamp>}
					{deal.stock.quantity > 0 && deal.isLowStock && (
						<Stamp tone="soon">{t('shopping.shops.low_stock', { amount: stock })}</Stamp>
					)}
					{deal.stock.quantity > 0 && !deal.isLowStock && t('shopping.in_stock', { amount: stock })}
					{deal.isOld && <span>{t('shopping.shops.old_price', { month: dates.monthName(deal.boughtOn) })}</span>}
				</span>
			</div>
			<span className="max-w-2/5 shrink-0 text-right tabular-nums">
				<b className="block text-base">{perUnit(deal.cents)}</b>
				<span className="block text-sm text-balance text-muted-foreground">
					{t('shopping.shops.price_at', { shop: deal.next.shop, price: money(deal.next.cents) })}
				</span>
			</span>
			<Button
				variant="outline"
				size="icon"
				aria-label={t('shopping.shops.add_deal', { name: deal.name })}
				className="-mr-1 size-10 shrink-0 bg-card text-primary"
				onClick={() =>
					router.visit(
						{ route: 'shopping.store', routeParams: { household: household.id } },
						{ data: { name: deal.name, state: deal.state }, preserveScroll: true, preserveState: true },
					)
				}
			>
				<PlusIcon />
			</Button>
		</li>
	);
}

function PartCard({
	part,
	isOpen,
	isEmpty,
	summary,
	children,
}: {
	part: Part;
	isOpen: boolean;
	isEmpty: boolean;
	summary?: ReactNode;
	children: ReactNode;
}) {
	const t = useTranslate();

	return (
		<section
			data-open={isOpen ? '' : undefined}
			className="rounded-[14px] border bg-card px-4 pt-3.5 pb-1.5 max-lg:not-data-open:hidden"
		>
			<h2 className="mb-1 text-xl max-lg:sr-only">{t(`shopping.shops.parts.${part}`)}</h2>
			{isEmpty ? (
				<p className="py-4 text-base text-muted-foreground">{t(`shopping.shops.empty.${part}`)}</p>
			) : (
				<>
					{summary && <p className="text-[15px] text-muted-foreground tabular-nums">{summary}</p>}
					{children}
				</>
			)}
		</section>
	);
}

interface ShopViewProps {
	shop: Shop;
	items: ShoppingItem[];
	plannedRecipes: PlannedRecipe[];
	prices: ShoppingPrices;
	catalog: Catalog;
}

export function ShopView({ shop, items, plannedRecipes, prices, catalog }: ShopViewProps) {
	const t = useTranslate();
	const settings = useInventorySettings();
	const { money } = useMoneyFormat(settings.currency);
	const [openPart, setOpenPart] = useState<Part>('here');
	const pricesOf = new Map(prices.items.map((itemPrices) => [itemPrices.itemId, itemPrices]));
	const elsewhereItems = items.filter(({ id }) => shop.elsewhereItemIds.includes(id));
	const hereItems = items.filter(({ id }) => !shop.elsewhereItemIds.includes(id));
	const toTakeHere = hereItems.filter(({ taken }) => !taken);
	const toTakeElsewhere = elsewhereItems.filter(({ taken }) => !taken);
	const bestCount = toTakeHere.filter(({ id }) => shop.bestItemIds.includes(id)).length;
	const unknownCount = toTakeHere.filter(({ id }) => !pricesOf.has(id)).length;
	const counts = { here: toTakeHere.length, elsewhere: toTakeElsewhere.length, deals: shop.deals.length };

	const lineOf = (item: ShoppingItem) => ({
		item,
		recipes: plannedRecipes.filter(({ itemIds }) => itemIds.includes(item.id)),
		prices: pricesOf.get(item.id),
		catalog,
	});

	return (
		<>
			<fieldset aria-label={shop.shop} className="mb-3.5 flex min-w-0 border-b border-input lg:hidden">
				{PARTS.map((part) => (
					<button
						key={part}
						type="button"
						aria-pressed={part === openPart}
						onClick={() => setOpenPart(part)}
						className="-mb-px flex h-11 flex-auto cursor-pointer items-center justify-center gap-1.25 border-b-3 border-transparent px-1 text-[15px] font-semibold whitespace-nowrap text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:text-foreground"
					>
						{t(`shopping.shops.parts.${part}`)}
						<span className="font-bold tabular-nums in-aria-pressed:text-primary">{counts[part]}</span>
					</button>
				))}
			</fieldset>
			<div className="grid items-start gap-6 lg:grid-cols-3">
				<PartCard
					part="here"
					isOpen={openPart === 'here'}
					isEmpty={counts.here === 0}
					summary={
						<>
							{bestCount > 0 && (
								<b className="text-sage-foreground">{t('shopping.shops.best_count', { count: bestCount })}</b>
							)}
							{bestCount > 0 && unknownCount > 0 && ' · '}
							{unknownCount > 0 && t('shopping.shops.unknown_count', { count: unknownCount })}
						</>
					}
				>
					{[...Map.groupBy(hereItems, ({ aisle }) => aisle)].map(([aisle, aisleItems]) => (
						<section
							key={aisle}
							data-swatch={AISLE_SWATCHES[aisle]}
							data-folded={aisleItems.every(({ taken }) => taken) ? '' : undefined}
							className="foldable"
						>
							<div className="min-h-0 overflow-hidden">
								<h3 className="flex h-9 items-center gap-2 pt-1.5 text-sm text-muted-foreground">
									<span aria-hidden className="size-2.5 rounded-full bg-(--swatch)" />
									{t(`catalog.aisles.${aisle}`)}
								</h3>
								<div className="overflow-hidden">
									<ul className="-mt-px">
										{aisleItems.map((item) => (
											<li key={item.id} data-folded={item.taken ? '' : undefined} className="foldable">
												<HereLine shop={shop} {...lineOf(item)} />
											</li>
										))}
									</ul>
								</div>
							</div>
						</section>
					))}
				</PartCard>
				<PartCard
					part="elsewhere"
					isOpen={openPart === 'elsewhere'}
					isEmpty={counts.elsewhere === 0}
					summary={
						shop.gain > 0 && (
							<b className="text-sage-foreground">{t('shopping.shops.gain', { amount: money(shop.gain) })}</b>
						)
					}
				>
					<div className="overflow-hidden">
						<ul className="-mt-px">
							{elsewhereItems.map((item) => {
								const line = lineOf(item);

								return (
									<li key={item.id} data-folded={item.taken ? '' : undefined} className="foldable">
										<ShoppingLine {...line}>
											{line.prices && <PriceElsewhere prices={line.prices} shop={shop.shop} />}
										</ShoppingLine>
									</li>
								);
							})}
						</ul>
					</div>
				</PartCard>
				<PartCard
					part="deals"
					isOpen={openPart === 'deals'}
					isEmpty={counts.deals === 0}
					summary={t('shopping.shops.not_listed')}
				>
					<ul className="divide-y divide-dashed">
						{shop.deals.map((deal) => (
							<DealRow key={deal.ingredientId} deal={deal} />
						))}
					</ul>
				</PartCard>
			</div>
		</>
	);
}
