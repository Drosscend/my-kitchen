import { Link } from '@adonisjs/inertia/react';
import { Head, usePage } from '@inertiajs/react';
import { ArrowLeftIcon, ArrowRightIcon, ShoppingBasketIcon, TrendingUpIcon } from 'lucide-react';
import { type ReactNode } from 'react';
import { type Data } from '@generated/data';
import { CategoryMark } from '~/components/category_mark';
import { Page } from '~/components/page';
import { ReceiptsToCheck } from '~/components/receipts_to_check';
import { ShoppingHeader } from '~/components/shopping_header';
import { SpendingPeriods } from '~/components/spending_periods';
import { useDateFormat } from '~/lib/dates';
import { useMoneyFormat } from '~/lib/money';
import { staggerDelay } from '~/lib/motion';
import { usePriceFormat } from '~/lib/prices';
import { type ReceiptToCheck } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';
import { type InertiaProps } from '~/types';

type YearSpending = Data.Inventory.YearSpending;

type PageProps = InertiaProps<{ spending: YearSpending; receipts: ReceiptToCheck[] }>;

function YearArrow({ year, label, children }: { year: number; label: string; children: ReactNode }) {
	const household = useHousehold();

	return (
		<Link
			route="spending.year"
			routeParams={{ household: household.id }}
			data={{ year }}
			preserveScroll
			preserveState
			aria-label={label}
			className="grid size-11 place-items-center rounded-full text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
		>
			{children}
		</Link>
	);
}

const BAR_HEIGHT_PX = 64;

function YearBars({ months, currency }: { months: YearSpending['months']; currency: string }) {
	const t = useTranslate();
	const household = useHousehold();
	const dates = useDateFormat();
	const { money, round } = useMoneyFormat(currency);
	const highest = Math.max(...months.map(({ total }) => total), 1);

	return (
		<ul className="mt-4 flex items-end gap-1 sm:gap-2">
			{months.map(({ month, total }, index) => (
				<li key={month} className="min-w-0 flex-1">
					<Link
						route="spending.show"
						routeParams={{ household: household.id }}
						data={{ month }}
						aria-label={t('spending.month_total', { month: dates.month(month), amount: money(total) })}
						className="flex flex-col items-center gap-1 rounded-md text-xs text-muted-foreground tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
					>
						<span className="flex h-22 w-full flex-col items-center justify-end gap-1">
							{total > 0 && <span className="max-sm:hidden">{round(total)}</span>}
							<span
								style={{
									height: `${(total / highest) * BAR_HEIGHT_PX}px`,
									animationDelay: `${staggerDelay(index, months.length)}s`,
								}}
								className="min-h-0.75 w-full shrink-0 origin-bottom rounded-sm bg-primary motion-safe:animate-grow"
							/>
						</span>
						<span className="max-sm:hidden">{dates.shortMonth(month)}</span>
						<span className="sm:hidden">{dates.narrowMonth(month)}</span>
					</Link>
				</li>
			))}
		</ul>
	);
}

function Card({ title, children }: { title: string; children: ReactNode }) {
	return (
		<section className="rounded-[14px] border bg-card px-4 pt-4 pb-1 sm:px-6">
			<h2 className="mb-1 text-xl">{title}</h2>
			<ul className="divide-y divide-dashed">{children}</ul>
		</section>
	);
}

interface CardRowProps {
	mark: ReactNode;
	name: string;
	detail: string;
	figure: string;
	figureDetail?: string;
}

function CardRow({ mark, name, detail, figure, figureDetail }: CardRowProps) {
	return (
		<li className="flex min-h-17 items-center gap-3 py-2">
			{mark}
			<span className="min-w-0 flex-1">
				<span className="block text-base font-semibold">{name}</span>
				<span className="block text-sm text-muted-foreground">{detail}</span>
			</span>
			<span className="shrink-0 text-right tabular-nums">
				<b className="block text-base">{figure}</b>
				{figureDetail && <span className="block text-sm text-muted-foreground">{figureDetail}</span>}
			</span>
		</li>
	);
}

function PriceChangeRow({ change, previousYear }: { change: YearSpending['rises'][number]; previousYear: number }) {
	const t = useTranslate();
	const { locale } = usePage().props;
	const { perUnit } = usePriceFormat(change);
	const percent = new Intl.NumberFormat(locale, { style: 'percent', signDisplay: 'exceptZero' });

	return (
		<CardRow
			mark={<CategoryMark category={change.category} className="size-8.5" />}
			name={change.name}
			detail={t('spending.year.price_before', { price: perUnit(change.previousCents), year: String(previousYear) })}
			figure={percent.format(change.percent / 100)}
			figureDetail={perUnit(change.cents)}
		/>
	);
}

function comparisonKey({ change, isOngoing }: { change: number; isOngoing: boolean }) {
	if (change === 0) {
		return 'spending.year.same_as';
	}

	if (isOngoing) {
		return change > 0 ? 'spending.year.more_so_far' : 'spending.year.less_so_far';
	}

	return change > 0 ? 'spending.year.more_than' : 'spending.year.less_than';
}

export default function YearSpendingPage({ spending, receipts }: PageProps) {
	const t = useTranslate();
	const settings = useInventorySettings();
	const { money, change: signed } = useMoneyFormat(settings.currency);
	const { year, change, causes, rises, falls, dearest } = spending;
	const title = String(year);
	const highestPaid = dearest[0]?.paid ?? 1;

	return (
		<>
			<Head title={title} />
			<Page>
				<ShoppingHeader current="purchases" receiptCount={receipts.length} />
				<ReceiptsToCheck receipts={receipts} />
				<SpendingPeriods current="year" />
				<div className="grid grid-cols-1 items-start gap-5.5 lg:grid-cols-2">
					<div className="flex flex-col gap-5.5">
						<section className="rounded-[14px] border bg-card px-4 pt-1.5 pb-4 sm:px-6">
							<div className="flex items-center justify-between">
								{spending.previousYear ? (
									<YearArrow year={spending.previousYear} label={t('spending.year.previous')}>
										<ArrowLeftIcon aria-hidden className="size-4.5" />
									</YearArrow>
								) : (
									<span className="size-11" />
								)}
								<h2 className="text-[17px] font-bold">{title}</h2>
								{spending.nextYear ? (
									<YearArrow year={spending.nextYear} label={t('spending.year.next')}>
										<ArrowRightIcon aria-hidden className="size-4.5" />
									</YearArrow>
								) : (
									<span className="size-11" />
								)}
							</div>
							<div className="text-center">
								<p className="text-5xl leading-tight font-extrabold tracking-tight font-stretch-80%">
									{money(spending.total)}
								</p>
								{change !== null && (
									<p className="text-[15px] text-muted-foreground">
										{t(comparisonKey({ change, isOngoing: spending.isOngoing }), {
											amount: money(Math.abs(change)),
											year: String(year - 1),
										})}
									</p>
								)}
							</div>
							<YearBars months={spending.months} currency={settings.currency} />
						</section>
						{causes && (
							<Card title={t('spending.year.causes')}>
								<CardRow
									mark={<TrendingUpIcon aria-hidden className="mx-1.5 size-5.5 shrink-0 text-primary" />}
									name={t(causes.prices < 0 ? 'spending.year.lower_prices' : 'spending.year.higher_prices')}
									detail={t('spending.year.compared', { count: causes.comparedCount })}
									figure={signed(causes.prices)}
								/>
								<CardRow
									mark={<ShoppingBasketIcon aria-hidden className="mx-1.5 size-5.5 shrink-0 text-primary" />}
									name={t(causes.purchases < 0 ? 'spending.year.fewer_purchases' : 'spending.year.more_purchases')}
									detail={t('spending.year.trips', {
										count: spending.tripCount,
										previous: spending.previousTripCount,
										year: String(year - 1),
									})}
									figure={signed(causes.purchases)}
								/>
							</Card>
						)}
					</div>
					<div className="flex flex-col gap-5.5">
						{rises.length > 0 && (
							<Card title={t('spending.year.rises')}>
								{rises.map((rise) => (
									<PriceChangeRow key={rise.name} change={rise} previousYear={year - 1} />
								))}
							</Card>
						)}
						{falls.length > 0 && (
							<Card title={t('spending.year.falls')}>
								{falls.map((fall) => (
									<PriceChangeRow key={fall.name} change={fall} previousYear={year - 1} />
								))}
							</Card>
						)}
						{dearest.length > 0 && (
							<Card title={t('spending.year.dearest')}>
								{dearest.map(({ name, category, paid }) => (
									<li key={name} className="flex min-h-14 items-center gap-3 py-1.5">
										<CategoryMark category={category} className="size-7" />
										<span className="min-w-0 flex-1">
											<span className="flex justify-between gap-3 text-base">
												<span className="truncate font-semibold">{name}</span>
												<b className="tabular-nums">{money(paid)}</b>
											</span>
											<span
												aria-hidden
												style={{ width: `${(paid / highestPaid) * 100}%` }}
												className="mt-1 block h-1.5 rounded-full bg-primary"
											/>
										</span>
									</li>
								))}
							</Card>
						)}
					</div>
				</div>
			</Page>
		</>
	);
}
