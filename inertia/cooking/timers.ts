import { type ActiveTimers, type SyncedTimer } from '~/cooking/types';

type SyncedTimers = Record<string, SyncedTimer>;

export function computeTimers(synced: SyncedTimers, now: number): ActiveTimers {
	const timers: ActiveTimers = {};

	for (const [id, timer] of Object.entries(synced)) {
		if (timer.pausedRemaining !== undefined) {
			timers[id] = { remaining: timer.pausedRemaining, total: timer.total, isRunning: false };
		} else {
			const remaining = Math.max(0, timer.total - Math.floor((now - timer.startedAt) / 1000));
			timers[id] = { remaining, total: timer.total, isRunning: remaining > 0 };
		}
	}

	return timers;
}

/**
 * The timers one action changes, null for one that is reset. A device sends
 * nothing else, so it never writes over a timer another one just changed.
 */
export type TimerChange = Record<string, SyncedTimer | null>;

/**
 * A paused timer starts again from what was left.
 */
export function startTimer(synced: SyncedTimers, id: string, duration: number, now: number) {
	return { [id]: { total: synced[id]?.pausedRemaining ?? duration, startedAt: now } };
}

export function stopTimer(synced: SyncedTimers, id: string, now: number) {
	const timer = synced[id];

	if (!timer) {
		return {};
	}

	const remaining = Math.max(0, timer.total - Math.floor((now - timer.startedAt) / 1000));

	return { [id]: { ...timer, pausedRemaining: remaining } };
}

export function resetTimer(id: string) {
	return { [id]: null };
}

export function withTimerChange(synced: SyncedTimers, change: TimerChange): SyncedTimers {
	return Object.fromEntries(
		Object.entries({ ...synced, ...change }).flatMap(([id, timer]) => (timer ? [[id, timer]] : [])),
	);
}

export function hasRunningTimer(synced: SyncedTimers) {
	return Object.values(synced).some((timer) => timer.pausedRemaining === undefined);
}
