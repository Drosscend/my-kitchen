import { Link, useHttp } from '@adonisjs/inertia/react';
import { ChevronRightIcon } from 'lucide-react';
import { type ReactElement, useState } from 'react';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { PriceCurve } from '~/components/price_curve';
import { PriceSeason } from '~/components/price_season';
import { ShopMark } from '~/components/shop_mark';
import { ShopName } from '~/components/shop_name';
import { ShopPrices } from '~/components/shop_prices';
import { Stamp } from '~/components/stamp';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { useDateFormat } from '~/lib/dates';
import { type PriceHistory, usePriceFormat } from '~/lib/prices';
import { useQuantityFormat } from '~/lib/quantities';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

function changeKey(change: number) {
	if (change === 0) {
		return 'prices.same';
	}

	return change > 0 ? 'prices.more' : 'prices.less';
}

function PriceStamp({ history }: { history: PriceHistory }) {
	const t = useTranslate();

	if (history.isLow) {
		return <Stamp tone="ok">{t('prices.low')}</Stamp>;
	}

	return history.season && !history.season.best.isNow && <Stamp tone="soon">{t('prices.off_season')}</Stamp>;
}

function PriceFact({ label, price, detail }: { label: string; price: string; detail: string }) {
	return (
		<div>
			<dt className="text-muted-foreground">{label}</dt>
			<dd className="text-base font-bold tabular-nums">{price}</dd>
			<dd className="text-muted-foreground">{detail}</dd>
		</div>
	);
}

function PriceDetails({ history }: { history: PriceHistory }) {
	const t = useTranslate();
	const household = useHousehold();
	const dates = useDateFormat();
	const quantities = useQuantityFormat();
	const { money, perUnit, unit } = usePriceFormat(history);

	return (
		<div className="flex min-w-0 flex-col gap-5">
			<div>
				<p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground">
					<b className="text-4xl leading-none font-extrabold tracking-tight text-foreground font-stretch-80% tabular-nums">
						{money(history.cents)}
					</b>
					<span className="text-base">/ {unit}</span>
					<span className="ml-auto">
						<PriceStamp history={history} />
					</span>
				</p>
				{history.change !== null && (
					<p className="mt-1 text-base text-muted-foreground">
						{t(changeKey(history.change), { amount: money(Math.abs(history.change)) })}
					</p>
				)}
			</div>
			{history.curve.length > 1 && <PriceCurve history={history} />}
			{history.extremes && (
				<dl className="grid grid-cols-3 gap-3">
					{history.usualCents !== null && (
						<PriceFact label={t('prices.usual')} price={money(history.usualCents)} detail={t('prices.over_a_year')} />
					)}
					<PriceFact
						label={t('prices.lowest')}
						price={money(history.extremes.lowest.cents)}
						detail={dates.day(history.extremes.lowest.boughtOn)}
					/>
					<PriceFact
						label={t('prices.highest')}
						price={money(history.extremes.highest.cents)}
						detail={dates.day(history.extremes.highest.boughtOn)}
					/>
				</dl>
			)}
			{history.season && <PriceSeason history={history} season={history.season} />}
			{history.shops.length > 1 && <ShopPrices prices={history} />}
			<section>
				<h3 className="text-base font-bold">{t('prices.all_purchases')}</h3>
				<ul className="divide-y divide-dashed">
					{history.purchases.map(({ tripId, shop, boughtOn, amount, price, cents }) => (
						<li key={tripId}>
							<Link
								route="purchases.show"
								routeParams={{ household: household.id, id: tripId }}
								className="flex min-h-14 items-center gap-3 rounded-md py-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
							>
								<ShopMark name={shop?.name} />
								<span className="min-w-0 flex-1">
									<span className="block text-base leading-snug font-semibold">
										<ShopName shop={shop} />
									</span>
									<span className="block text-muted-foreground">
										{dates.day(boughtOn)} · {quantities.toBuy(amount)}
									</span>
								</span>
								<span className="shrink-0 text-right tabular-nums">
									<b className="block text-base">{money(price)}</b>
									<span className="block text-muted-foreground">{perUnit(cents)}</span>
								</span>
								<ChevronRightIcon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
							</Link>
						</li>
					))}
				</ul>
			</section>
		</div>
	);
}

interface PriceDialogProps {
	product: { name: string; ingredientId?: string };
	trigger: ReactElement;
}

export function PriceDialog({ product, trigger }: PriceDialogProps) {
	const t = useTranslate();
	const household = useHousehold();
	const [isOpen, setOpen] = useState(false);
	const reading = useHttp({ route: 'prices.show', routeParams: { household: household.id }, qs: product });
	const history = reading.response?.history;

	return (
		<DialogSheet
			open={isOpen}
			onOpenChange={(willOpen) => {
				setOpen(willOpen);

				if (willOpen) {
					void reading.submit().catch(() => {});
				}
			}}
		>
			<DialogTrigger render={trigger} />
			<DialogSheetContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="pr-8 text-xl font-extrabold">{t('prices.title', { name: product.name })}</DialogTitle>
				</DialogHeader>
				{history ? (
					<PriceDetails history={history} />
				) : (
					<output className="py-10 text-center text-base text-muted-foreground">
						{t(reading.processing ? 'prices.loading' : 'prices.unavailable')}
					</output>
				)}
			</DialogSheetContent>
		</DialogSheet>
	);
}
