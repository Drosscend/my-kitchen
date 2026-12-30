import { type DragControls } from 'motion/react';
import { type PointerEvent, useRef, useState } from 'react';

const HOLD_MS = 200;

/**
 * React only listens passively to `touchmove`, which could not stop the page from scrolling under a row in hand. The
 * listener outlives the handle: a row that enters another aisle is mounted again, while the touch stays on the old one.
 */
function keepPageStill(handle: HTMLElement | null) {
	function onTouchMove(event: TouchEvent) {
		if (handle?.hasAttribute('data-held')) {
			event.preventDefault();
		}
	}

	handle?.addEventListener('touchmove', onTouchMove, { passive: false });
}

/**
 * A finger takes the row after a moment, so a scroll that starts on the handle stays a scroll. A mouse takes it at once.
 * React also hands over what happens in the dialogs a row opens, which are elsewhere in the page.
 */
export function useHoldToDrag(controls: DragControls) {
	const timer = useRef<number>(undefined);
	const [isHeld, setHeld] = useState(false);

	function onPointerDown(event: PointerEvent) {
		if (!(event.target instanceof Node) || !event.currentTarget.contains(event.target)) {
			return;
		}

		if (event.pointerType === 'mouse') {
			controls.start(event);

			return;
		}

		clearTimeout(timer.current);

		timer.current = window.setTimeout(() => {
			setHeld(true);
			navigator.vibrate?.(10);
			controls.start(event);
		}, HOLD_MS);
	}

	function release() {
		clearTimeout(timer.current);
		setHeld(false);
	}

	return {
		isHeld,
		handleProps: {
			'ref': keepPageStill,
			'data-held': isHeld ? '' : undefined,
			onPointerDown,
			'onPointerUp': release,
			'onPointerCancel': release,
		},
	};
}
