import { Link } from '@adonisjs/inertia/react';
import { type ReactNode } from 'react';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

const TABS = [
	{ tab: 'list', route: 'shopping.index' },
	{ tab: 'purchases', route: 'spending.show' },
] as const;

interface ShoppingHeaderProps {
	current: (typeof TABS)[number]['tab'];
	receiptCount: number;
	children?: ReactNode;
}

export function ShoppingHeader({ current, receiptCount, children }: ShoppingHeaderProps) {
	const t = useTranslate();
	const household = useHousehold();

	return (
		<div className="mb-4 flex flex-col gap-4 lg:mb-6 lg:flex-row lg:items-center lg:justify-between">
			<div className="flex items-center justify-between gap-x-6 gap-y-3 max-sm:flex-wrap sm:justify-start">
				<h1 className="text-4xl leading-none sm:text-[44px]">{t('shopping.title')}</h1>
				<nav aria-label={t('shopping.title')} className="flex gap-0.5 rounded-xl border bg-card p-0.75">
					{TABS.map(({ tab, route }) => (
						<Link
							key={tab}
							route={route}
							routeParams={{ household: household.id }}
							aria-current={tab === current ? 'page' : undefined}
							className="flex h-9.5 items-center gap-1.5 rounded-[9px] px-3.5 text-[15px] font-semibold whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-cornflower aria-[current=page]:text-foreground sm:px-5"
						>
							{t(`shopping.tabs.${tab}`)}
							{tab === 'purchases' && receiptCount > 0 && (
								<span className="grid h-5 min-w-5 place-items-center rounded-full bg-warning px-1 text-xs font-bold text-foreground tabular-nums">
									<span aria-hidden>{receiptCount}</span>
									<span className="sr-only">{t('receipts.to_check', { count: receiptCount })}</span>
								</span>
							)}
						</Link>
					))}
				</nav>
			</div>
			{children}
		</div>
	);
}
