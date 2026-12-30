import { useDateFormat } from '~/lib/dates';
import { type PriceHistory, usePriceFormat } from '~/lib/prices';
import { useTranslate } from '~/lib/translate';

const WIDTH = 346;
const HEIGHT = 160;
const PADDING = { side: 28, top: 28, bottom: 62 };
const SHOWN_PURCHASES = 6;

/**
 * The time the `draw` animation of the line takes, which each point waits for.
 */
const DRAWING_SECONDS = 0.6;

/**
 * Filled and hollow points tell two shops apart, never three.
 */
export function PriceCurve({ history }: { history: PriceHistory }) {
	const t = useTranslate();
	const dates = useDateFormat();
	const { money, perUnit } = usePriceFormat(history);
	const purchases = history.purchases.slice(0, SHOWN_PURCHASES).toReversed();
	const prices = purchases.map(({ cents }) => cents);
	const lowest = Math.min(...prices);
	const span = Math.max(...prices) - lowest;
	const [firstShop, secondShop, ...otherShops] = new Set(purchases.map(({ shop }) => shop));
	const isComparing = secondShop !== undefined && otherShops.length === 0;

	const points = purchases.map((purchase, index) => {
		const height = HEIGHT - PADDING.top - PADDING.bottom;
		const ratio = span === 0 ? 0.5 : (purchase.cents - lowest) / span;

		return {
			...purchase,
			x: PADDING.side + (index * (WIDTH - PADDING.side * 2)) / (purchases.length - 1),
			y: PADDING.top + height * (1 - ratio),
			isLow: ratio < 0.5,
			isLast: index === purchases.length - 1,
			isHollow: isComparing && purchase.shop === secondShop,
		};
	});

	return (
		<figure>
			<svg
				viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
				role="img"
				aria-label={purchases.map(({ boughtOn, cents }) => `${dates.dayOfYear(boughtOn)} ${perUnit(cents)}`).join(', ')}
				className="w-full text-primary"
			>
				<line x1={0} x2={WIDTH} y1={HEIGHT - 28} y2={HEIGHT - 28} className="stroke-border" />
				<polyline
					points={points.map(({ x, y }) => `${x},${y}`).join(' ')}
					fill="none"
					stroke="currentColor"
					strokeWidth={2}
					strokeLinejoin="round"
					pathLength={1}
					className="[stroke-dasharray:1] motion-safe:animate-draw"
				/>
				{points.map((point, index) => (
					<g
						key={point.tripId}
						style={{ animationDelay: `${(index * DRAWING_SECONDS) / points.length}s` }}
						className="motion-safe:animate-appear"
					>
						<circle
							cx={point.x}
							cy={point.y}
							r={5.5}
							stroke="currentColor"
							strokeWidth={2.5}
							fill={point.isHollow ? 'var(--color-card)' : 'currentColor'}
						/>
						<text
							x={point.x}
							y={point.y + (point.isLow ? 22 : -13)}
							textAnchor="middle"
							data-last={point.isLast ? '' : undefined}
							className="fill-foreground text-[13px] tabular-nums data-last:font-bold"
						>
							{money(point.cents)}
						</text>
						<text x={point.x} y={HEIGHT - 8} textAnchor="middle" className="fill-muted-foreground text-xs">
							{dates.dayOfYear(point.boughtOn)}
						</text>
					</g>
				))}
			</svg>
			{isComparing && (
				<figcaption className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground">
					{[firstShop, secondShop].map((shop, index) => (
						<span key={shop} className="flex items-center gap-2">
							<span
								aria-hidden
								data-hollow={index === 1 ? '' : undefined}
								className="size-3 rounded-full border-[2.5px] border-primary bg-primary data-hollow:bg-transparent"
							/>
							{shop ?? t('spending.some_shop')}
						</span>
					))}
				</figcaption>
			)}
		</figure>
	);
}
