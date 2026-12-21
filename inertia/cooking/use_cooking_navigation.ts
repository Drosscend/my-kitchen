import { useEffect, useEffectEvent, useRef, type TouchEvent } from 'react';

interface CookingNavigationOptions {
	onPrevious: () => void;
	onNext: () => void;
	onExit: () => void;
	canGoPrevious: boolean;
	canGoNext: boolean;
	isPaused: boolean;
}

const SWIPE_THRESHOLD = 50;

export function useCookingNavigation({
	onPrevious,
	onNext,
	onExit,
	canGoPrevious,
	canGoNext,
	isPaused,
}: CookingNavigationOptions) {
	const touchStart = useRef<{ x: number; y: number } | null>(null);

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

	function handleTouchStart(event: TouchEvent) {
		touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
	}

	function handleTouchEnd(event: TouchEvent) {
		if (!touchStart.current) {
			return;
		}

		const deltaX = event.changedTouches[0].clientX - touchStart.current.x;
		const deltaY = event.changedTouches[0].clientY - touchStart.current.y;
		touchStart.current = null;

		if (Math.abs(deltaX) < SWIPE_THRESHOLD || Math.abs(deltaY) > Math.abs(deltaX)) {
			return;
		}

		if (deltaX < 0 && canGoNext) {
			onNext();
		} else if (deltaX > 0 && canGoPrevious) {
			onPrevious();
		}
	}

	return { handleTouchStart, handleTouchEnd };
}
