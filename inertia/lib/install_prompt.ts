import { useSyncExternalStore } from 'react';

interface InstallPromptEvent extends Event {
	prompt: () => Promise<void>;
}

declare global {
	interface WindowEventMap {
		beforeinstallprompt: InstallPromptEvent;
	}
}

let held: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function hold(event: InstallPromptEvent | null) {
	held = event;

	for (const listener of listeners) {
		listener();
	}
}

/**
 * Chrome fires it once per load of the page, often before the page that offers to install the application.
 */
export function holdInstallPrompt() {
	window.addEventListener('beforeinstallprompt', hold);
	window.addEventListener('appinstalled', () => hold(null));
}

function subscribe(listener: () => void) {
	listeners.add(listener);

	return () => listeners.delete(listener);
}

export function isInstalled() {
	return window.matchMedia('(display-mode: standalone)').matches;
}

/**
 * Null while the browser offers no installation: Chrome waits for a tap and thirty seconds of visit, iPhone never does.
 */
export function useInstallPrompt() {
	const event = useSyncExternalStore(subscribe, () => held);

	if (!event) {
		return null;
	}

	return async () => {
		// The event asks only once.
		hold(null);
		await event.prompt();
	};
}
