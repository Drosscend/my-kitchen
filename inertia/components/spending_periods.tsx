import { Link } from '@adonisjs/inertia/react';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

const PERIODS = [
	{ period: 'month', route: 'spending.show' },
	{ period: 'year', route: 'spending.year' },
] as const;

export function SpendingPeriods({ current }: { current: (typeof PERIODS)[number]['period'] }) {
	const t = useTranslate();
	const household = useHousehold();

	return (
		<nav
			aria-label={t('spending.period')}
			className="mb-5 grid w-fit auto-cols-fr grid-flow-col gap-0.75 rounded-[10px] border bg-card p-0.75"
		>
			{PERIODS.map(({ period, route }) => (
				<Link
					key={period}
					route={route}
					routeParams={{ household: household.id }}
					aria-current={period === current ? 'page' : undefined}
					className="grid h-9.5 place-items-center rounded-[7px] px-5 text-sm font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
				>
					{t(`spending.periods.${period}`)}
				</Link>
			))}
		</nav>
	);
}
