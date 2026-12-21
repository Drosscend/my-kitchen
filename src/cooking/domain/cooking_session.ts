import { randomInt } from 'node:crypto';
import { addHours } from '#utils/dates';
import type { RecipeView } from '#recipes/queries/recipe_query';

export const SESSION_CODE_PATTERN = /^\d{6}$/;

/**
 * A running timer only stores when it started, in server time: every
 * device derives the remaining time from the same clock. A paused timer
 * stores what is left instead.
 */
export interface SyncedTimer {
	total: number;
	startedAt: number;
	pausedRemaining?: number;
}

export interface CookingSessionState {
	currentStepIndex: number;
	activeTimers: Record<string, SyncedTimer>;
	closed: boolean;
}

/**
 * A change holds only the timers it touches, null for one that is reset: two
 * devices changing their own timer at the same time keep both.
 */
interface CookingSessionUpdate {
	currentStepIndex?: number;
	activeTimers?: Record<string, SyncedTimer | null>;
	closed?: boolean;
}

export interface CookingSession {
	code: string;
	recipe: RecipeView;
	state: CookingSessionState;
	updatedAt: Date;
}

export interface SessionNotFoundError {
	type: 'session_not_found';
}

export interface CodeExhaustedError {
	type: 'code_exhausted';
}

export const INITIAL_STATE: CookingSessionState = {
	currentStepIndex: -1,
	activeTimers: {},
	closed: false,
};

/**
 * Steps live between the ingredient screen (-1) and the last step, a
 * closed session stays closed. A timer belongs to a step that has one: it
 * neither lasts longer than its step says nor starts in the future.
 */
export function applyUpdate(
	state: CookingSessionState,
	update: CookingSessionUpdate,
	steps: RecipeView['steps'],
	now: Date,
): CookingSessionState {
	const timers = { ...state.activeTimers, ...update.activeTimers };
	const stepIndex = update.currentStepIndex ?? state.currentStepIndex;

	return {
		currentStepIndex: Math.max(-1, Math.min(steps.length - 1, stepIndex)),
		activeTimers: Object.fromEntries(
			steps.flatMap(({ ref, timerSeconds }) => {
				const timer = timers[ref];

				if (!timer || timerSeconds === null) {
					return [];
				}

				const total = Math.min(timer.total, timerSeconds);
				const startedAt = Math.min(timer.startedAt, now.getTime());

				return [[ref, { ...timer, total, startedAt }]];
			}),
		),
		closed: state.closed || (update.closed ?? false),
	};
}

/**
 * A session lives six hours after its last change, or after the end of its
 * last running timer when that comes later.
 */
export function sessionExpiry(state: CookingSessionState, now: Date) {
	const timerEnds = Object.values(state.activeTimers)
		.filter((timer) => timer.pausedRemaining === undefined)
		.map((timer) => timer.startedAt + timer.total * 1000);

	return addHours(Math.max(now.getTime(), ...timerEnds), 6);
}

export function generateSessionCode() {
	return randomInt(0, 1_000_000).toString().padStart(6, '0');
}
