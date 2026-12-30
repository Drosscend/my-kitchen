import { usePage } from '@inertiajs/react';
import { ChevronRightIcon } from 'lucide-react';
import { useState } from 'react';
import { formatAmount } from '#core/text';
import { CategoryMark } from '~/components/category_mark';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { useMoneyFormat } from '~/lib/money';
import { type RecipeCost } from '~/lib/prices';
import { useTranslate } from '~/lib/translate';

export function RecipeCostDialog({ cost }: { cost: RecipeCost }) {
	const t = useTranslate();
	const { locale } = usePage().props;
	const { money } = useMoneyFormat(cost.currency);
	const [isOpen, setOpen] = useState(false);

	const perServing = t(cost.isPartial ? 'prices.at_least_per_serving' : 'prices.per_serving', {
		amount: money(cost.perServing),
	});

	return (
		<>
			<Button
				variant="outline"
				className="mt-4 h-10 rounded-full bg-card px-4 text-[15px] font-bold"
				onClick={() => setOpen(true)}
			>
				{perServing}
				<ChevronRightIcon data-icon="inline-end" />
			</Button>
			<DialogSheet open={isOpen} onOpenChange={setOpen}>
				<DialogSheetContent className="sm:max-w-lg">
					<DialogHeader>
						<DialogTitle className="pr-8 text-xl font-extrabold">{t('prices.recipe_cost')}</DialogTitle>
					</DialogHeader>
					<div className="flex flex-col gap-4">
						<div>
							<p className="text-4xl leading-none font-extrabold tracking-tight font-stretch-80% tabular-nums">
								{money(cost.total)}
							</p>
							<p className="mt-1 text-base text-muted-foreground">{t('prices.from_last_purchases', { perServing })}</p>
						</div>
						<ul className="divide-y divide-dashed">
							{cost.lines.map(({ ref, name, amount, unit, category, cents }) => (
								<li key={ref} className="flex min-h-12.5 items-center gap-3 text-base">
									<CategoryMark category={category ?? 'other'} className="size-7" />
									<span className="min-w-0 flex-1">{name}</span>
									{amount !== null && (
										<span className="shrink-0 text-muted-foreground tabular-nums">
											{formatAmount(amount, locale)} {unit}
										</span>
									)}
									<b className="min-w-16 shrink-0 text-right tabular-nums">{money(cents)}</b>
								</li>
							))}
						</ul>
						{cost.uncounted.length > 0 && (
							<p className="text-muted-foreground">{t('prices.uncounted', { names: cost.uncounted.join(', ') })}</p>
						)}
					</div>
				</DialogSheetContent>
			</DialogSheet>
		</>
	);
}
