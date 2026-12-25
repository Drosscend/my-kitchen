import { useEffect } from 'react';

/**
 * `public/sw.js` reads it, so a tap on a notification does not replace the recipe being edited.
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
