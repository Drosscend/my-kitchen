import { Link, useRouter } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { ArrowLeftIcon, ChevronDownIcon, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { type Data } from '@generated/data';
import { CategoryMark } from '~/components/category_mark';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { Page } from '~/components/page';
import { PriceRises } from '~/components/price_rises';
import { ShopMark } from '~/components/shop_mark';
import { Stamp } from '~/components/stamp';
import { StoreTripItemDialog } from '~/components/store_trip_item_dialog';
import { TripPaymentDialog } from '~/components/trip_payment_dialog';
import { Button } from '~/components/ui/button';
import { type Catalog } from '~/lib/catalog';
import { useDateFormat } from '~/lib/dates';
import { groupLines } from '~/lib/line_groups';
import { useMoneyFormat } from '~/lib/money';
import { useQuantityFormat } from '~/lib/quantities';
import { shopLabel } from '~/lib/shop';
import { type Shop } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';
import { type InertiaProps } from '~/types';

type ShoppingTrip = Data.Inventory.ShoppingTrip;

type PageProps = InertiaProps<{ trip: ShoppingTrip; shops: Shop[]; catalog: Catalog }>;

interface TripItemsProps {
	title: string;
	amount: string | null;
	items: ShoppingTrip['items'];
	/**
	 * Null once the household follows no price.
	 */
	money: ((cents: number) => string) | null;
	onStore: (item: ShoppingTrip['items'][number]) => void;
}

type TripItemRowProps = Pick<TripItemsProps, 'money' | 'onStore'> & {
	item: ShoppingTrip['items'][number];
	isGrouped?: boolean;
};

function TripItemRow({ item, isGrouped = false, money, onStore }: TripItemRowProps) {
	const t = useTranslate();
	const quantities = useQuantityFormat();

	return (
		<li className="flex min-h-12.5 items-center gap-3 py-1.5 text-base">
			{!isGrouped && <CategoryMark category={item.category} className="size-7" />}
			<span className="min-w-0 flex-1">
				<span className="block font-semibold">{(isGrouped && item.text) || item.name}</span>
				<span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground tabular-nums">
					{item.amount && quantities.toBuy(item.amount)}
					{item.storage === 'in_stock' && !isGrouped && <Stamp tone="ok">{t('recipes.in_stock')}</Stamp>}
				</span>
			</span>
			{money && item.price !== null && (
				<span className="min-w-16 shrink-0 text-right font-bold tabular-nums">{money(item.price)}</span>
			)}
			{item.storage === 'left_out' && (
				<Button
					variant="ghost"
					size="icon"
					aria-label={t('spending.store_item', { name: item.name })}
					className="-mr-2.5 size-11 shrink-0"
					onClick={() => onStore(item)}
				>
					<PlusIcon />
				</Button>
			)}
		</li>
	);
}

function TripItems({ title, amount, items, money, onStore }: TripItemsProps) {
	const t = useTranslate();
	const quantities = useQuantityFormat();

	return (
		<section className="rounded-xl border bg-card px-4 pt-4 pb-1 sm:px-6">
			<div className="mb-1 flex items-baseline justify-between gap-3">
				<h2 className="text-xl">{title}</h2>
				{amount && <b className="text-lg tabular-nums">{amount}</b>}
			</div>
			<ul className="divide-y divide-dashed">
				{groupLines(items, ({ storage }) => storage ?? '').map((group) => {
					const [first] = group.lines;

					return group.lines.length === 1 ? (
						<TripItemRow key={first.id} item={first} money={money} onStore={onStore} />
					) : (
						<li key={first.id}>
							<details className="group">
								<summary className="flex min-h-12.5 cursor-pointer list-none items-center gap-3 rounded-md py-1.5 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
									<CategoryMark category={first.category} className="size-7" />
									<span className="min-w-0 flex-1">
										<span className="block font-semibold">{first.name}</span>
										<span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground tabular-nums">
											<span className="flex items-center gap-1">
												{group.amount && quantities.toBuy(group.amount)}
												<ChevronDownIcon className="size-4 group-open:rotate-180" />
											</span>
											{first.storage === 'in_stock' && <Stamp tone="ok">{t('recipes.in_stock')}</Stamp>}
										</span>
									</span>
									{money && group.price !== null && (
										<span className="min-w-16 shrink-0 text-right font-bold tabular-nums">{money(group.price)}</span>
									)}
								</summary>
								<ul className="mb-2 ml-10 divide-y divide-dashed border-t border-dashed">
									{group.lines.map((item) => (
										<TripItemRow key={item.id} item={item} isGrouped money={money} onStore={onStore} />
									))}
								</ul>
							</details>
						</li>
					);
				})}
			</ul>
		</section>
	);
}

export default function ShowPurchases({ trip, shops, catalog }: PageProps) {
	const t = useTranslate();
	const household = useHousehold();
	const router = useRouter();
	const dates = useDateFormat();
	const settings = useInventorySettings();
	const { money } = useMoneyFormat(settings.currency);
	const [isEditing, setEditing] = useState(false);
	const [leftOut, setLeftOut] = useState<ShoppingTrip['items'][number] | null>(null);
	const shop = trip.shop ?? { name: t('spending.some_shop'), town: null };
	const stored = trip.items.filter(({ isFood }) => isFood);
	const others = trip.items.filter(({ isFood }) => !isFood);
	const total = settings.tracksPrices ? trip.total : null;

	return (
		<>
			<Head title={`${shopLabel(shop)}, ${dates.day(trip.boughtOn)}`} />
			<Page>
				<div className="-mt-2 mb-4 flex items-center justify-between sm:mb-6">
					<Button
						variant="ghost"
						className="-ml-2.5 text-muted-foreground"
						render={<Link route="purchases.index" routeParams={{ household: household.id }} />}
					>
						<ArrowLeftIcon data-icon="inline-start" />
						{t('spending.my_purchases')}
					</Button>
					<div className="flex items-center gap-1">
						<Button variant="outline" onClick={() => setEditing(true)}>
							<PencilIcon data-icon="inline-start" />
							{t('common.edit')}
						</Button>
						<ConfirmDeleteDialog
							title={t('spending.remove.title')}
							description={t('spending.remove.description')}
							onConfirm={() =>
								router.visit({ route: 'purchases.destroy', routeParams: { household: household.id, id: trip.id } })
							}
							trigger={
								<Button variant="ghost" size="icon" aria-label={t('spending.remove.action')}>
									<Trash2Icon className="text-muted-foreground" />
								</Button>
							}
						/>
					</div>
				</div>
				<header className="mb-6 flex items-center gap-3.5">
					<ShopMark name={trip.shop?.name} className="size-13.5" />
					<div className="min-w-0 flex-1">
						<h1 className="text-3xl leading-none max-sm:text-2xl">{shop.name}</h1>
						{shop.town && <p className="mt-1 text-base leading-snug font-semibold">{shop.town}</p>}
						<p className="mt-1 text-muted-foreground">{dates.longDay(trip.boughtOn)}</p>
					</div>
					{total !== null && (
						<p className="shrink-0 text-3xl font-extrabold tracking-tight font-stretch-80% tabular-nums">
							{money(total)}
						</p>
					)}
					{settings.tracksPrices && total === null && (
						<Button variant="outline" onClick={() => setEditing(true)}>
							<PlusIcon data-icon="inline-start" />
							{t('spending.total')}
						</Button>
					)}
				</header>
				<PriceRises items={trip.items} currency={settings.currency} />
				<div className="grid grid-cols-1 items-start gap-5.5 lg:grid-cols-2">
					{stored.length > 0 && (
						<TripItems
							title={t('spending.food')}
							amount={total === null || trip.nonFoodTotal === null ? null : money(total - trip.nonFoodTotal)}
							items={stored}
							money={settings.tracksPrices ? money : null}
							onStore={setLeftOut}
						/>
					)}
					{(others.length > 0 || (total !== null && Boolean(trip.nonFoodTotal))) && (
						<TripItems
							title={t('spending.non_food')}
							amount={total === null || trip.nonFoodTotal === null ? null : money(trip.nonFoodTotal)}
							items={others}
							money={settings.tracksPrices ? money : null}
							onStore={setLeftOut}
						/>
					)}
				</div>
				<StoreTripItemDialog tripId={trip.id} item={leftOut} catalog={catalog} onDone={() => setLeftOut(null)} />
				<TripPaymentDialog
					tripId={trip.id}
					payment={trip}
					shops={shops}
					open={isEditing}
					onDone={() => setEditing(false)}
				/>
			</Page>
		</>
	);
}
