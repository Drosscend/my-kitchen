import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { client } from '~/client';
import { toast } from '~/components/ui/toast';
import { acquireWakeLock, ensureAudioContext, playTimerSound, releaseWakeLock } from '~/cooking/device';
import {
	computeTimers,
	hasRunningTimer,
	resetTimer as timerReset,
	startTimer as timerStarted,
	stopTimer as timerStopped,
	withTimerChange,
	type TimerChange,
} from '~/cooking/timers';
import { type CookingSessionPayload } from '~/cooking/types';

const POLL_INTERVAL_MS = 500;

// A hidden tab still has to hear about a timer started on another device.
const HIDDEN_POLL_INTERVAL_MS = 5000;
const MAX_RETRY_DELAY_MS = 30_000;

// A browser runs a longer timeout at once.
const MAX_TIMEOUT_MS = 2 ** 31 - 1;

type SessionState = CookingSessionPayload['state'];

type CookingSessionUpdate = Partial<Pick<SessionState, 'currentStepIndex' | 'closed'> & { activeTimers: TimerChange }>;

/**
 * Every date of a session (updatedAt, a timer's startedAt) is in server
 * time: devices sharing a session have no other common clock, and a
 * phone easily drifts by several seconds. The server clock travels with
 * every response, the offset is refreshed each time.
 */
export function useCookingSession(initial: CookingSessionPayload) {
	const [session, setSession] = useState(initial);
	const [expired, setExpired] = useState(false);
	const clockOffset = useRef(0);
	const [activeTimers, setActiveTimers] = useState(() => computeTimers(initial.state.activeTimers, initial.serverNow));
	const latest = useRef(session);
	// The browser restores a page left earlier with the props it had, its server clock included: the first answer is
	// always applied.
	const lastUpdate = useRef(0);
	// In-flight PATCH count. A poll answer that left before them describes
	// an earlier state, and applying it would undo the change just made.
	const pending = useRef(0);

	useEffect(() => {
		latest.current = session;
	}, [session]);

	const stateUrl = client.urlFor('cooking.state', { code: initial.code });

	function serverNow() {
		return Date.now() + clockOffset.current;
	}

	const applyRemote = useEffectEvent((payload: CookingSessionPayload) => {
		setSession(payload);
		lastUpdate.current = payload.state.updatedAt;
		setActiveTimers(computeTimers(payload.state.activeTimers, serverNow()));
	});

	useEffect(() => {
		clockOffset.current = initial.serverNow - Date.now();

		let delay = POLL_INTERVAL_MS;
		let stopped = false;
		let polling = false;

		async function poll() {
			if (latest.current.state.closed) {
				return;
			}

			polling = true;

			if (pending.current === 0) {
				try {
					const response = await fetch(stateUrl, { headers: { accept: 'application/json' } });

					if (response.status === 404) {
						setExpired(true);

						return;
					}

					if (!response.ok) {
						throw new Error();
					}

					const payload: CookingSessionPayload = await response.json();

					clockOffset.current = payload.serverNow - Date.now();

					if (pending.current === 0 && payload.state.updatedAt > lastUpdate.current) {
						applyRemote(payload);
					}

					delay = POLL_INTERVAL_MS;
				} catch {
					// A missed poll is caught up by the next one.
					delay = Math.min(delay * 2, MAX_RETRY_DELAY_MS);
				}
			}

			polling = false;

			if (!stopped) {
				timeout = setTimeout(
					poll,
					document.visibilityState === 'hidden' ? Math.max(delay, HIDDEN_POLL_INTERVAL_MS) : delay,
				);
			}
		}

		function catchUp() {
			if (document.visibilityState === 'visible' && !polling) {
				clearTimeout(timeout);
				void poll();
			}
		}

		let timeout = setTimeout(poll, 0);
		document.addEventListener('visibilitychange', catchUp);

		return () => {
			stopped = true;
			clearTimeout(timeout);
			document.removeEventListener('visibilitychange', catchUp);
		};
	}, [stateUrl, initial.serverNow]);

	const syncedTimers = session.state.activeTimers;

	useEffect(() => {
		if (!hasRunningTimer(syncedTimers)) {
			return;
		}

		const interval = setInterval(() => {
			setActiveTimers(computeTimers(latest.current.state.activeTimers, serverNow()));
		}, 1000);

		return () => clearInterval(interval);
	}, [syncedTimers]);

	useEffect(() => {
		const now = serverNow();

		const timeouts = Object.values(syncedTimers)
			.filter((timer) => timer.pausedRemaining === undefined)
			.map((timer) => timer.startedAt + timer.total * 1000 - now)
			.filter((delay) => delay > 0 && delay <= MAX_TIMEOUT_MS)
			.map((delay) => setTimeout(playTimerSound, delay));

		return () => timeouts.forEach(clearTimeout);
	}, [syncedTimers]);

	useEffect(() => {
		void acquireWakeLock();

		function onVisibility() {
			if (document.visibilityState === 'visible') {
				void acquireWakeLock();
			}
		}

		document.addEventListener('visibilitychange', onVisibility);

		return () => {
			document.removeEventListener('visibilitychange', onVisibility);
			releaseWakeLock();
		};
	}, []);

	function update({ activeTimers: timerChange, ...change }: CookingSessionUpdate) {
		const current = latest.current;
		const timers = withTimerChange(current.state.activeTimers, timerChange ?? {});
		const optimistic = { ...current, state: { ...current.state, ...change, activeTimers: timers } };
		setSession(optimistic);
		latest.current = optimistic;

		setActiveTimers(computeTimers(timers, serverNow()));

		pending.current += 1;

		return fetch(client.urlFor('cooking.state.update', { code: initial.code }), {
			method: 'PATCH',
			headers: { 'content-type': 'application/json', 'accept': 'application/json' },
			body: JSON.stringify({ ...change, activeTimers: timerChange }),
		})
			.then((response) => (response.ok ? response.json() : Promise.reject(new Error())))
			.then((payload: CookingSessionPayload) => {
				clockOffset.current = payload.serverNow - Date.now();
			})
			.catch(() => {
				toast.error('Erreur de synchronisation');
				// The local state was refused, the next poll reapplies the server one.
				lastUpdate.current = 0;
			})
			.finally(() => {
				pending.current -= 1;
			});
	}

	const stepCount = session.recipe.steps.length;

	function goToStep(index: number) {
		ensureAudioContext();
		update({ currentStepIndex: Math.max(-1, Math.min(stepCount - 1, index)) });
	}

	function startTimer(id: string, duration: number) {
		ensureAudioContext();
		update({ activeTimers: timerStarted(latest.current.state.activeTimers, id, duration, serverNow()) });
	}

	function stopTimer(id: string) {
		update({ activeTimers: timerStopped(latest.current.state.activeTimers, id, serverNow()) });
	}

	function resetTimer(id: string) {
		update({ activeTimers: timerReset(id) });
	}

	return {
		recipe: session.recipe,
		closed: session.state.closed,
		expired,
		currentStepIndex: session.state.currentStepIndex,
		activeTimers,
		previousStep: () => goToStep(session.state.currentStepIndex - 1),
		nextStep: () => goToStep(session.state.currentStepIndex + 1),
		goToStep,
		startTimer,
		stopTimer,
		resetTimer,
		close: () => update({ closed: true }),
	};
}
