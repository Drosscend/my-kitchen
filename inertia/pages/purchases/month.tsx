import { Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { ArrowLeftIcon, ArrowRightIcon, ReceiptTextIcon } from 'lucide-react';
import { type ReactNode } from 'react';
import { type Data } from '@generated/data';
import { CategoryMark } from '~/components/category_mark';
import { Page } from '~/components/page';
import { ReceiptsToCheck } from '~/components/receipts_to_check';
import { ShoppingHeader } from '~/components/shopping_header';
import { SpendingPeriods } from '~/components/spending_periods';
import { TripList } from '~/components/trip_list';
import { Button } from '~/components/ui/button';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '~/components/ui/empty';
import { useDateFormat } from '~/lib/dates';
import { useMoneyFormat } from '~/lib/money';
import { staggerDelay } from '~/lib/motion';
import { type ReceiptToCheck } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';
import { type InertiaProps } from '~/types';

type MonthSpending = Data.Inventory.MonthSpending;

type PageProps = InertiaProps<{ spending: MonthSpending; receipts: ReceiptToCheck[] }>;

function MonthLink({ month, label, className, children }: MonthLinkProps) {
	const household = useHousehold();

	return (
		<Link
			route="spending.show"
			routeParams={{ household: household.id }}
			data={{ month }}
			preserveScroll
			preserveState
			aria-label={label}
			className={className}
		>
			{children}
		</Link>
	);
}

interface MonthLinkProps {
	month: string;
	label: string;
	className: string;
	children: ReactNode;
}

function MonthArrow({ month, label, children }: Omit<MonthLinkProps, 'className'>) {
	return (
		<MonthLink
			month={month}
			label={label}
			className="grid size-11 place-items-center rounded-full text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
		>
			{children}
		</MonthLink>
	);
}

const BAR_HEIGHT_PX = 64;

function MonthBars({ spending, currency }: { spending: MonthSpending; currency: string }) {
	const t = useTranslate();
	const dates = useDateFormat();
	const { money, round } = useMoneyFormat(currency);
	const highest = Math.max(...spending.months.map(({ total }) => total), 1);

	return (
		<ul className="flex items-end gap-2">
			{spending.months.map(({ month, total }, index) => (
				<li key={month} className="min-w-0 flex-1">
					<MonthLink
						month={month}
						label={t('spending.month_total', { month: dates.month(month), amount: money(total) })}
						className="group/bar flex flex-col items-center gap-1 rounded-md text-xs text-muted-foreground tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-current:font-extrabold data-current:text-foreground"
					>
						<span data-current={month === spending.month ? '' : undefined} className="contents">
							<span className="flex h-22 w-full flex-col items-center justify-end gap-1">
								{total > 0 && round(total)}
								<span
									style={{
										height: `${(total / highest) * BAR_HEIGHT_PX}px`,
										animationDelay: `${staggerDelay(index, spending.months.length)}s`,
									}}
									className="min-h-0.75 w-full shrink-0 origin-bottom rounded-sm bg-primary/25 in-data-current:bg-primary motion-safe:animate-grow"
								/>
							</span>
							{dates.shortMonth(month)}
						</span>
					</MonthLink>
				</li>
			))}
		</ul>
	);
}

function SpendingPart({
	label,
	tone,
	amount,
	change,
}: {
	label: string;
	tone: string;
	amount: string;
	change?: string;
}) {
	return (
		<div className="flex min-h-8 items-center gap-2.5 text-base">
			<span aria-hidden data-tone={tone} className="size-3 rounded-[4px] bg-primary data-[tone=rest]:bg-warning" />
			<span className="flex-1 font-semibold">{label}</span>
			{change && <span className="text-sm text-muted-foreground tabular-nums">{change}</span>}
			<span className="min-w-20 text-right font-bold tabular-nums">{amount}</span>
		</div>
	);
}

export default function MonthSpendingPage({ spending, receipts }: PageProps) {
	const t = useTranslate();
	const household = useHousehold();
	const dates = useDateFormat();
	const settings = useInventorySettings();
	const { money, change } = useMoneyFormat(settings.currency);
	const params = { household: household.id };
	const { total, food, nonFood } = spending.spending;
	const title = dates.month(spending.month);

	return (
		<>
			<Head title={title} />
			<Page>
				<ShoppingHeader current="purchases" receiptCount={receipts.length} />
				<ReceiptsToCheck receipts={receipts} />
				{settings.tracksPrices && <SpendingPeriods current="month" />}
				<div className="grid grid-cols-1 items-start gap-5.5 lg:grid-cols-2">
					<section className="rounded-[14px] border bg-card px-4 pt-1.5 pb-4 sm:px-6">
						<div className="flex items-center justify-between">
							<MonthArrow month={spending.previousMonth} label={t('spending.previous_month')}>
								<ArrowLeftIcon aria-hidden className="size-4.5" />
							</MonthArrow>
							<h2 className="text-[17px] font-bold">{title}</h2>
							{spending.nextMonth ? (
								<MonthArrow month={spending.nextMonth} label={t('spending.next_month')}>
									<ArrowRightIcon aria-hidden className="size-4.5" />
								</MonthArrow>
							) : (
								<span className="size-11" />
							)}
						</div>
						{settings.tracksPrices && (
							<div className="flex flex-col gap-4">
								<div className="text-center">
									<p className="text-5xl leading-tight font-extrabold tracking-tight font-stretch-80%">
										{money(total)}
									</p>
									{spending.change && (
										<p className="text-[15px] text-muted-foreground">
											{t(comparisonKey(spending.change.total), {
												amount: money(Math.abs(spending.change.total)),
												month: dates.monthName(spending.previousMonth),
											})}
										</p>
									)}
								</div>
								<MonthBars spending={spending} currency={settings.currency} />
								<div className="border-t border-dashed pt-2">
									<SpendingPart
										label={t('spending.food')}
										tone="food"
										amount={money(food)}
										change={spending.change ? change(spending.change.food) : undefined}
									/>
									<SpendingPart
										label={t('spending.non_food')}
										tone="rest"
										amount={money(nonFood)}
										change={spending.change ? change(spending.change.nonFood) : undefined}
									/>
								</div>
							</div>
						)}
						{settings.tracksPrices && spending.categories.length > 0 && (
							<ul className="mt-3 border-t border-dashed pt-2">
								{spending.categories.map(({ category, total: amount }) => (
									<li key={category} className="flex min-h-10 items-center gap-3 text-base">
										<CategoryMark category={category} className="size-7" />
										<span className="min-w-0 flex-1 truncate">{t(`catalog.categories.${category}`)}</span>
										<span className="tabular-nums">{money(amount)}</span>
									</li>
								))}
							</ul>
						)}
					</section>

					{spending.trips.length > 0 ? (
						<section className="rounded-[14px] border bg-card px-4 pt-4 pb-1 sm:px-6">
							<h2 className="mb-1 text-xl">{t('spending.trips')}</h2>
							<TripList trips={spending.trips} />
							<div className="border-t border-dashed py-1 text-center">
								<Button variant="link" render={<Link route="purchases.index" routeParams={params} />}>
									{t('spending.all_purchases')}
								</Button>
							</div>
						</section>
					) : (
						<Empty className="rounded-[14px] border bg-card">
							<EmptyHeader>
								<EmptyMedia variant="icon">
									<ReceiptTextIcon />
								</EmptyMedia>
								<EmptyTitle>{t('spending.no_trip')}</EmptyTitle>
							</EmptyHeader>
							<Button variant="link" render={<Link route="purchases.index" routeParams={params} />}>
								{t('spending.all_purchases')}
							</Button>
						</Empty>
					)}
				</div>
			</Page>
		</>
	);
}

function comparisonKey(change: number) {
	if (change === 0) {
		return 'spending.same_as';
	}

	return change > 0 ? 'spending.more_than' : 'spending.less_than';
}
