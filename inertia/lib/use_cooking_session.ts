import { useHttp } from '@adonisjs/inertia/react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { toast } from '~/components/ui/toast';
import { acquireWakeLock, ensureAudioContext, playTimerSound, releaseWakeLock } from '~/lib/cooking_device';
import {
	computeTimers,
	hasRunningTimer,
	resetTimer as timerReset,
	startTimer as timerStarted,
	stopTimer as timerStopped,
	withTimerChange,
	type TimerChange,
} from '~/lib/cooking_timers';
import { type CookingSessionPayload } from '~/lib/cooking_types';
import { useTranslate } from '~/lib/translate';

const POLL_INTERVAL_MS = 500;

// A hidden tab still has to hear about a timer started on another device.
const HIDDEN_POLL_INTERVAL_MS = 5000;
const MAX_RETRY_DELAY_MS = 30_000;

// A browser runs a longer timeout at once.
const MAX_TIMEOUT_MS = 2 ** 31 - 1;

type SessionState = CookingSessionPayload['state'];

type CookingSessionUpdate = Partial<Pick<SessionState, 'currentStepIndex' | 'closed'> & { activeTimers: TimerChange }>;

/**
 * Every date of a session is in server time: a phone easily drifts by several seconds, so its offset is measured on
 * each response.
 */
export function useCookingSession(initial: CookingSessionPayload) {
	const t = useTranslate();
	const [session, setSession] = useState(initial);
	const [expired, setExpired] = useState(false);
	const clockOffset = useRef(0);
	const [activeTimers, setActiveTimers] = useState(() => computeTimers(initial.state.activeTimers, initial.serverNow));
	const latest = useRef(session);
	// The browser restores a page left earlier with the props it had, its server clock included: the first answer is
	// always applied.
	const lastUpdate = useRef(0);
	// A poll answer that left before a change being sent describes an earlier state, and applying it would undo that
	// change.
	const pending = useRef(0);

	useEffect(() => {
		latest.current = session;
	}, [session]);

	const reading = useHttp({ route: 'cooking.state', routeParams: { code: initial.code } });
	const writing = useHttp({ route: 'cooking.state.update', routeParams: { code: initial.code } });
	const readState = useEffectEvent((options: Parameters<typeof reading.submit>[0]) => reading.submit(options));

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
			let isExpired = false;

			if (pending.current === 0) {
				try {
					const payload = await readState({
						onHttpException: ({ status }) => {
							isExpired = status === 404;
						},
					});

					clockOffset.current = payload.serverNow - Date.now();

					if (pending.current === 0 && payload.state.updatedAt > lastUpdate.current) {
						applyRemote(payload);
					}

					delay = POLL_INTERVAL_MS;
				} catch {
					if (isExpired) {
						setExpired(true);

						return;
					}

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
	}, [initial.serverNow]);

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

		return () => {
			for (const timeout of timeouts) {
				clearTimeout(timeout);
			}
		};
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

		writing.transform(() => ({ ...change, activeTimers: timerChange }));

		return writing
			.submit()
			.then((payload) => {
				clockOffset.current = payload.serverNow - Date.now();
			})
			.catch(() => {
				toast.error(t('cooking.sync_failed'));
				// The local state was refused: the next poll applies the one of the server.
				lastUpdate.current = 0;
			})
			.finally(() => {
				pending.current -= 1;
			});
	}

	const stepCount = session.recipe.steps.length;

	function goToStep(index: number) {
		ensureAudioContext();
		void update({ currentStepIndex: Math.max(-1, Math.min(stepCount - 1, index)) });
	}

	function startTimer(id: string, duration: number) {
		ensureAudioContext();
		void update({ activeTimers: timerStarted(latest.current.state.activeTimers, id, duration, serverNow()) });
	}

	function stopTimer(id: string) {
		void update({ activeTimers: timerStopped(latest.current.state.activeTimers, id, serverNow()) });
	}

	function resetTimer(id: string) {
		void update({ activeTimers: timerReset(id) });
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
