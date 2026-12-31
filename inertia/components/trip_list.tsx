import { Link } from '@adonisjs/inertia/react';
import { ChevronRightIcon } from 'lucide-react';
import { ShopMark } from '~/components/shop_mark';
import { ShopName } from '~/components/shop_name';
import { useDateFormat } from '~/lib/dates';
import { useMoneyFormat } from '~/lib/money';
import { type ShoppingTripSummary } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';

export function TripList({ trips }: { trips: ShoppingTripSummary[] }) {
	const t = useTranslate();
	const household = useHousehold();
	const dates = useDateFormat();
	const settings = useInventorySettings();
	const { money } = useMoneyFormat(settings.currency);

	return (
		<div className="@container">
			<ul className="grid grid-cols-1 gap-x-12 @3xl:grid-cols-2">
				{trips.map((trip) => (
					<li key={trip.id} className="min-w-0 border-dashed not-first:border-t @3xl:nth-2:border-t-0">
						<Link
							route="purchases.show"
							routeParams={{ household: household.id, id: trip.id }}
							className="flex min-h-15.5 items-center gap-3 rounded-md py-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
						>
							<ShopMark name={trip.shop?.name} />
							<span className="min-w-0 flex-1">
								<span className="block text-base leading-snug font-semibold">
									<ShopName shop={trip.shop} />
								</span>
								<span className="block text-muted-foreground">
									{dates.weekday(trip.boughtOn)} · {t('spending.item_count', { count: trip.itemCount })}
								</span>
							</span>
							{settings.tracksPrices && trip.total !== null && (
								<span className="shrink-0 text-base font-bold tabular-nums">{money(trip.total)}</span>
							)}
							<ChevronRightIcon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
						</Link>
					</li>
				))}
			</ul>
		</div>
	);
}
