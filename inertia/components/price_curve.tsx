import { DateTime } from 'luxon';
import { useDateFormat } from '~/lib/dates';
import { type PriceHistory, usePriceFormat } from '~/lib/prices';
import { useTranslate } from '~/lib/translate';

const WIDTH = 346;
const HEIGHT = 156;
const PADDING = { side: 14, top: 28, bottom: 52 };
const LABEL_WIDTH = 56;

/**
 * The time the `draw` animation of the line takes, which each point waits for.
 */
const DRAWING_SECONDS = 0.6;

function timeOf(day: string) {
	return DateTime.fromISO(day, { zone: 'utc' }).toMillis();
}

function anchorAt(x: number) {
	if (x < LABEL_WIDTH / 2) {
		return 'start';
	}

	return x > WIDTH - LABEL_WIDTH / 2 ? 'end' : 'middle';
}

/**
 * The lowest and the highest price only: the last one is written above, the others are read along the line.
 */
export function PriceCurve({ history }: { history: PriceHistory }) {
	const t = useTranslate();
	const dates = useDateFormat();
	const { money, perUnit } = usePriceFormat(history);
	const { curve, extremes, usualCents } = history;
	const [first] = curve;
	const last = curve.at(-1) ?? first;
	const lowestCents = extremes?.lowest.cents ?? last.cents;
	const span = (extremes?.highest.cents ?? last.cents) - lowestCents;
	const duration = Math.max(timeOf(last.boughtOn) - timeOf(first.boughtOn), 1);

	const xOf = (day: string) =>
		PADDING.side + ((timeOf(day) - timeOf(first.boughtOn)) / duration) * (WIDTH - PADDING.side * 2);

	const yOf = (cents: number) =>
		PADDING.top + (HEIGHT - PADDING.top - PADDING.bottom) * (span === 0 ? 0.5 : 1 - (cents - lowestCents) / span);

	const lastX = xOf(last.boughtOn);

	const labels = extremes
		? [
				{ ...extremes.highest, isAbove: true },
				{ ...extremes.lowest, isAbove: false },
			]
		: [];

	const firstYear = Number(first.boughtOn.slice(0, 4));

	const years = Array.from({ length: Number(last.boughtOn.slice(0, 4)) - firstYear + 1 }, (_, index) => {
		const year = firstYear + index;
		const start = index === 0 ? xOf(first.boughtOn) : xOf(`${year}-01-01`);
		const end = Math.min(xOf(`${year + 1}-01-01`), lastX);

		return { year, start, end };
	});

	return (
		<svg
			viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
			role="img"
			aria-label={curve.map(({ boughtOn, cents }) => `${dates.day(boughtOn)} ${perUnit(cents)}`).join(', ')}
			className="w-full text-primary"
		>
			{usualCents !== null && (
				<line
					x1={0}
					x2={WIDTH}
					y1={yOf(usualCents)}
					y2={yOf(usualCents)}
					strokeDasharray="4 4"
					className="stroke-input"
				/>
			)}
			<line x1={0} x2={WIDTH} y1={HEIGHT - 24} y2={HEIGHT - 24} className="stroke-border" />
			<polyline
				points={curve.map(({ boughtOn, cents }) => `${xOf(boughtOn)},${yOf(cents)}`).join(' ')}
				fill="none"
				stroke="currentColor"
				strokeWidth={2}
				strokeLinejoin="round"
				pathLength={1}
				className="[stroke-dasharray:1] motion-safe:animate-draw"
			/>
			{curve.map(({ boughtOn, cents }, index) => (
				<circle
					key={`${boughtOn}-${index}`}
					cx={xOf(boughtOn)}
					cy={yOf(cents)}
					r={index === curve.length - 1 ? 5.5 : 4}
					fill="currentColor"
					stroke="var(--color-card)"
					strokeWidth={2}
					style={{ animationDelay: `${(index * DRAWING_SECONDS) / curve.length}s` }}
					className="motion-safe:animate-appear"
				>
					<title>{t('prices.on_day', { day: dates.day(boughtOn), price: perUnit(cents) })}</title>
				</circle>
			))}
			{labels.map(({ boughtOn, cents, isAbove }) => (
				<text
					key={`${boughtOn}-${cents}`}
					x={xOf(boughtOn)}
					y={yOf(cents) + (isAbove ? -11 : 20)}
					textAnchor={anchorAt(xOf(boughtOn))}
					className="fill-foreground text-[13px] font-bold tabular-nums"
				>
					{money(cents)}
				</text>
			))}
			{years.length === 1
				? [first, last].map(({ boughtOn }, index) => (
						<text
							key={index === 0 ? 'first' : 'last'}
							x={index === 0 ? 0 : WIDTH}
							y={HEIGHT - 6}
							textAnchor={index === 0 ? 'start' : 'end'}
							className="fill-muted-foreground text-xs"
						>
							{dates.dayOfYear(boughtOn)}
						</text>
					))
				: years.map(({ year, start, end }, index) => (
						<g key={year}>
							{index > 0 && <line x1={start} x2={start} y1={HEIGHT - 28} y2={HEIGHT - 20} className="stroke-input" />}
							{end - start > LABEL_WIDTH / 2 && (
								<text
									x={(start + end) / 2}
									y={HEIGHT - 6}
									textAnchor="middle"
									className="fill-muted-foreground text-xs"
								>
									{year}
								</text>
							)}
						</g>
					))}
		</svg>
	);
}
