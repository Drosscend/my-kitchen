import { cn } from 'cn';
import { type Data } from '@generated/data';

/**
 * The coloured squares are the four tabs of the application, at the bottom on a phone and at the top on a computer.
 */
const SCREENS = {
	phone: {
		body: { x: 13.5, y: 4, width: 21, height: 40, rx: 4.5 },
		lines: 'M18 12h7M18 18h12M18 23h10M18 28h12',
		tabs: { x: 16.8, y: 36, width: 2.9 },
	},
	tablet: {
		body: { x: 7, y: 5, width: 34, height: 38, rx: 4.5 },
		lines: 'M13 13h10M13 19h22M13 24h17M13 29h22',
		tabs: { x: 14, y: 35, width: 4.2 },
	},
	computer: {
		body: { x: 3, y: 6, width: 42, height: 29, rx: 3.5 },
		lines: 'M9 13h7M9 20h30M9 25h23M9 30h27',
		tabs: { x: 22, y: 11, width: 3.9 },
	},
};

export function DeviceDrawing({ kind, className }: { kind: Data.Notifications.Device['kind']; className?: string }) {
	const { body, lines, tabs } = SCREENS[kind];

	return (
		<svg
			aria-hidden
			viewBox="0 0 48 48"
			fill="none"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={cn('shrink-0', className)}
		>
			{kind === 'computer' && (
				<path d="M19 35h10l1.5 6.5h-13zM14 41.5h20" strokeWidth={1.8} className="fill-border stroke-foreground" />
			)}
			<rect {...body} strokeWidth={1.8} className="fill-card stroke-foreground" />
			<path d={lines} strokeWidth={2.4} className="stroke-border" />
			{['fill-mustard', 'fill-cornflower', 'fill-tomato', 'fill-sage'].map((colour, index) => (
				<rect
					key={colour}
					x={tabs.x + index * (tabs.width + 1)}
					y={tabs.y}
					width={tabs.width}
					height={3.8}
					rx={0.8}
					className={colour}
				/>
			))}
		</svg>
	);
}
