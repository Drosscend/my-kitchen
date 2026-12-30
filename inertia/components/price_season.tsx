import { useDateFormat } from '~/lib/dates';
import { type PriceHistory, usePriceFormat } from '~/lib/prices';
import { useTranslate } from '~/lib/translate';

const BAR_HEIGHT_PX = 72;

function firstDayOf(month: number) {
	return `2024-${String(month).padStart(2, '0')}-01`;
}

function isWithin(month: number, { from, to }: { from: number; to: number }) {
	return from <= to ? month >= from && month <= to : month >= from || month <= to;
}

interface PriceSeasonProps {
	history: PriceHistory;
	season: NonNullable<PriceHistory['season']>;
}

export function PriceSeason({ history, season }: PriceSeasonProps) {
	const t = useTranslate();
	const dates = useDateFormat();
	const { perUnit } = usePriceFormat(history);
	const { from, to } = season.best;
	const highest = Math.max(...season.months.map((cents) => cents ?? 0));
	const bestMonths = (from === to ? [from] : [from, to]).map((month) => dates.monthName(firstDayOf(month)));

	return (
		<section>
			<h3 className="text-base font-bold">{t('prices.best_season', { months: bestMonths.join(' – ') })}</h3>
			<ul className="mt-3 flex items-end gap-1">
				{season.months.map((cents, index) => {
					const month = index + 1;
					const name = dates.monthName(firstDayOf(month));
					const label = cents === null ? name : t('spending.month_total', { month: name, amount: perUnit(cents) });

					return (
						<li
							key={month}
							title={label}
							data-best={isWithin(month, season.best) ? '' : undefined}
							className="flex min-w-0 flex-1 flex-col items-center gap-1 text-xs text-muted-foreground data-best:font-bold data-best:text-sage-foreground"
						>
							<span className="sr-only">{label}</span>
							<span
								aria-hidden
								style={{ height: `${((cents ?? 0) / highest) * BAR_HEIGHT_PX}px` }}
								className="w-full rounded-sm bg-border in-data-best:bg-sage"
							/>
							<span aria-hidden>{dates.narrowMonth(firstDayOf(month))}</span>
						</li>
					);
				})}
			</ul>
			<p className="mt-2 text-muted-foreground">{t('prices.season_average')}</p>
		</section>
	);
}
