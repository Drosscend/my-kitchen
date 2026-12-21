import { useEffect } from 'react';

/**
 * Held while a recipe is being edited, so a tap on a notification opens
 * another window instead of replacing this one: `public/sw.js` reads it.
 */
export function useEditingLock() {
	useEffect(() => {
		if (!('locks' in navigator)) {
			return;
		}

		const { promise, resolve } = Promise.withResolvers<void>();
		void navigator.locks.request('recipe-editing', { mode: 'shared' }, () => promise);

		return () => resolve();
	}, []);
}
