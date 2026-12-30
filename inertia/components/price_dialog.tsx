import { useHttp } from '@adonisjs/inertia/react';
import { cloneElement, type ComponentProps, type ReactElement, useState } from 'react';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { PriceCurve } from '~/components/price_curve';
import { ShopMark } from '~/components/shop_mark';
import { Stamp } from '~/components/stamp';
import { type Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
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

function PriceDetails({ history }: { history: PriceHistory }) {
	const t = useTranslate();
	const dates = useDateFormat();
	const quantities = useQuantityFormat();
	const { money, perUnit, unit } = usePriceFormat(history);

	return (
		<div className="flex flex-col gap-5">
			<div>
				<p className="text-muted-foreground">
					<b className="text-4xl leading-none font-extrabold tracking-tight text-foreground font-stretch-80% tabular-nums">
						{money(history.cents)}
					</b>{' '}
					<span className="text-base">/ {unit}</span>
				</p>
				{history.change !== null && (
					<p className="mt-1 text-base text-muted-foreground">
						{t(changeKey(history.change), { amount: money(Math.abs(history.change)) })}
					</p>
				)}
			</div>
			{history.purchases.length > 1 && <PriceCurve history={history} />}
			{history.shops.length > 1 && (
				<section>
					<h3 className="text-base font-bold">{t('prices.by_shop')}</h3>
					<ul className="divide-y divide-dashed">
						{history.shops.map(({ shop, boughtOn, cents, isCheapest }) => (
							<li key={shop} className="flex min-h-14 items-center gap-3">
								<ShopMark shop={shop} />
								<span className="min-w-0 flex-1">
									<span className="block truncate text-base font-semibold">{shop}</span>
									<span className="block text-muted-foreground">{dates.day(boughtOn)}</span>
								</span>
								{isCheapest && <Stamp tone="ok">{t('prices.cheapest')}</Stamp>}
								<b className="shrink-0 text-base tabular-nums">{perUnit(cents)}</b>
							</li>
						))}
					</ul>
				</section>
			)}
			<section>
				<h3 className="text-base font-bold">{t('prices.all_purchases')}</h3>
				<ul className="divide-y divide-dashed">
					{history.purchases.map(({ tripId, shop, boughtOn, amount, price, cents }) => (
						<li key={tripId} className="flex min-h-14 items-center gap-3">
							<ShopMark shop={shop} />
							<span className="min-w-0 flex-1">
								<span className="block truncate text-base font-semibold">{shop ?? t('spending.some_shop')}</span>
								<span className="block truncate text-muted-foreground">
									{dates.day(boughtOn)} · {quantities.toBuy(amount)}
								</span>
							</span>
							<span className="shrink-0 text-right tabular-nums">
								<b className="block text-base">{money(price)}</b>
								<span className="block text-muted-foreground">{perUnit(cents)}</span>
							</span>
						</li>
					))}
				</ul>
			</section>
		</div>
	);
}

interface PriceDialogProps {
	product: { name: string; ingredientId?: string };
	trigger: ReactElement<ComponentProps<typeof Button>>;
}

export function PriceDialog({ product, trigger }: PriceDialogProps) {
	const t = useTranslate();
	const household = useHousehold();
	const [isOpen, setOpen] = useState(false);
	const reading = useHttp({ route: 'prices.show', routeParams: { household: household.id }, qs: product });
	const history = reading.response?.history;

	function open() {
		setOpen(true);
		void reading.submit().catch(() => {});
	}

	return (
		<>
			{cloneElement(trigger, { onClick: open })}
			<DialogSheet open={isOpen} onOpenChange={setOpen}>
				<DialogSheetContent className="sm:max-w-lg">
					<DialogHeader>
						<DialogTitle className="pr-8 text-xl font-extrabold">
							{t('prices.title', { name: product.name })}
						</DialogTitle>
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
		</>
	);
}
