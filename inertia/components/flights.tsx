import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { createContext, type ReactNode, use, useRef, useState } from 'react';
import { FLIGHT_SECONDS } from '~/lib/motion';

type Landing = 'shopping' | 'basket';

interface Point {
	x: number;
	y: number;
}

interface Departure {
	to: Landing;
	content: ReactNode;
	delay?: number;
}

interface Flight extends Omit<Departure, 'to'> {
	id: string;
	path: { from: Point; to: Point };
	landing: Element;
}

const ARC_HEIGHT_PX = 70;

const FlightsContext = createContext<(from: Element, departure: Departure) => void>(() => {});

/**
 * Gives a row the ref that sends a drawing to where its product goes, once `hasLeft` turns true: a page opened on a
 * product already gone sends nothing.
 */
export function useDeparture(hasLeft: boolean, departure: Departure) {
	const depart = use(FlightsContext);
	const hadLeft = useRef(hasLeft);

	return (row: Element | null) => {
		if (!row) {
			return;
		}

		if (hasLeft && !hadLeft.current) {
			depart(row, departure);
		}

		hadLeft.current = hasLeft;
	};
}

function centerOf(element: Element): Point {
	const { left, top, width, height } = element.getBoundingClientRect();

	return { x: left + width / 2, y: top + height / 2 };
}

/**
 * A landing is drawn once for phones and once for computers, and only one of them shows.
 */
function findLanding(landing: Landing) {
	return [...document.querySelectorAll(`[data-landing="${landing}"]`)].find((element) => element.checkVisibility());
}

function bump(landing: Element) {
	landing.animate({ scale: ['1', '1.2', '1'] }, { duration: 250, easing: 'ease-out' });
}

function showOnTop(layer: HTMLDivElement | null) {
	layer?.showPopover();
}

function FlyingItem({ flight, onLanded }: { flight: Flight; onLanded: () => void }) {
	const { from, to } = flight.path;
	const timing = { duration: FLIGHT_SECONDS, delay: flight.delay };

	return (
		<m.div
			className="absolute top-0 left-0"
			initial={{ x: from.x, y: from.y, opacity: 0 }}
			animate={{
				x: to.x,
				y: [from.y, Math.min(from.y, to.y) - ARC_HEIGHT_PX, to.y],
				scale: [1, 1.1, 0.5],
				rotate: [0, 12],
				opacity: [0, 1, 1],
			}}
			transition={{
				...timing,
				ease: 'linear',
				y: { ...timing, ease: ['easeOut', 'easeIn'] },
				opacity: { ...timing, times: [0, 0.1, 1] },
			}}
			onAnimationComplete={onLanded}
		>
			<div className="-translate-1/2">{flight.content}</div>
		</m.div>
	);
}

export function FlightsProvider({ children }: { children: ReactNode }) {
	const isReduced = useReducedMotion();
	const [flights, setFlights] = useState<Flight[]>([]);

	function depart(row: Element, { to, content, delay }: Departure) {
		const landing = findLanding(to);

		if (isReduced || !landing) {
			return;
		}

		const path = { from: centerOf(row), to: centerOf(landing) };

		setFlights((current) => [...current, { id: crypto.randomUUID(), content, delay, landing, path }]);
	}

	function land({ id, landing }: Flight) {
		setFlights((current) => current.filter((flight) => flight.id !== id));
		bump(landing);
	}

	return (
		<FlightsContext value={depart}>
			{children}
			{flights.length > 0 && (
				// The top layer, where the sheets are.
				<div
					ref={showOnTop}
					popover="manual"
					aria-hidden
					className="pointer-events-none fixed inset-0 m-0 size-full overflow-clip border-0 bg-transparent p-0"
				>
					{flights.map((flight) => (
						<FlyingItem key={flight.id} flight={flight} onLanded={() => land(flight)} />
					))}
				</div>
			)}
		</FlightsContext>
	);
}
