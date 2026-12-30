import { Link } from '@adonisjs/inertia/react';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';

const VIEWS = [
	{ view: 'month', route: 'spending.show', needsPrices: false },
	{ view: 'year', route: 'spending.year', needsPrices: true },
	{ view: 'products', route: 'purchases.products', needsPrices: false },
	{ view: 'trips', route: 'purchases.index', needsPrices: false },
] as const;

export function PurchaseViews({ current }: { current: (typeof VIEWS)[number]['view'] }) {
	const t = useTranslate();
	const household = useHousehold();
	const { tracksPrices } = useInventorySettings();
	const views = VIEWS.filter(({ needsPrices }) => tracksPrices || !needsPrices);

	return (
		<nav
			aria-label={t('shopping.tabs.purchases')}
			className="mb-5 grid auto-cols-fr grid-flow-col gap-0.75 rounded-[10px] border bg-card p-0.75 sm:w-fit"
		>
			{views.map(({ view, route }) => (
				<Link
					key={view}
					route={route}
					routeParams={{ household: household.id }}
					aria-current={view === current ? 'page' : undefined}
					className="grid h-9.5 place-items-center rounded-[7px] px-1 text-sm font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground sm:px-5"
				>
					{t(`spending.views.${view}`)}
				</Link>
			))}
		</nav>
	);
}
