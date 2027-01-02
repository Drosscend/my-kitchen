import { useSyncExternalStore } from 'react';

/**
 * How many gestures wait for the server, or null while it answers.
 */
type OfflineStatus = number | null;

const listeners = new Set<() => void>();
let status: OfflineStatus = null;

function subscribe(listener: () => void) {
	listeners.add(listener);

	return () => {
		listeners.delete(listener);
	};
}

export function setOfflineStatus(next: OfflineStatus) {
	status = next;

	for (const listener of listeners) {
		listener();
	}
}

export function useOfflineStatus() {
	return useSyncExternalStore(
		subscribe,
		() => status,
		() => null,
	);
}
