import { type PanInfo } from 'motion/react';
import { useEffect, useEffectEvent } from 'react';

interface CookingNavigationOptions {
	onPrevious: () => void;
	onNext: () => void;
	onExit: () => void;
	canGoPrevious: boolean;
	canGoNext: boolean;
	isPaused: boolean;
}

const SWIPE_DISTANCE_PX = 90;
const SWIPE_SPEED_PX_PER_SECOND = 400;

export function useCookingNavigation({
	onPrevious,
	onNext,
	onExit,
	canGoPrevious,
	canGoNext,
	isPaused,
}: CookingNavigationOptions) {
	const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
		const isBrowserShortcut = event.altKey || event.ctrlKey || event.metaKey;

		if (isPaused || isBrowserShortcut) {
			return;
		}

		if (event.key === 'ArrowLeft') {
			event.preventDefault();

			if (canGoPrevious) {
				onPrevious();
			}
		} else if (event.key === 'ArrowRight') {
			event.preventDefault();

			if (canGoNext) {
				onNext();
			}
		} else if (event.key === 'Escape') {
			event.preventDefault();
			onExit();
		}
	});

	useEffect(() => {
		// Captured before a dialog closes on Escape, or the same key would leave the cooking mode too.
		window.addEventListener('keydown', onKeyDown, { capture: true });

		return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
	}, []);

	function onSwipeEnd({ offset, velocity }: PanInfo) {
		const isSwipe = Math.abs(offset.x) > SWIPE_DISTANCE_PX || Math.abs(velocity.x) > SWIPE_SPEED_PX_PER_SECOND;

		if (isSwipe && offset.x < 0 && canGoNext) {
			onNext();
		} else if (isSwipe && offset.x > 0 && canGoPrevious) {
			onPrevious();
		}
	}

	return { onSwipeEnd };
}
