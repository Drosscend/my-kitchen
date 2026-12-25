import { randomInt } from 'node:crypto';
import { DateTime } from 'luxon';
import type { RecipeView } from '#recipes/queries/recipe_query';

export const SESSION_CODE_PATTERN = /^\d{6}$/;

/**
 * Dates are in server time, the only clock two devices share.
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
 * It holds only the timers it touches, null for one that is reset: two devices changing their own timer both keep it.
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
 * The ingredient screen is step -1. A timer never lasts longer than its step says, nor starts in the future.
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
 * Six hours after the last change, or after the end of the last running timer when that comes later.
 */
export function sessionExpiry(state: CookingSessionState, now: Date) {
	const timerEnds = Object.values(state.activeTimers)
		.filter((timer) => timer.pausedRemaining === undefined)
		.map((timer) => timer.startedAt + timer.total * 1000);

	return DateTime.fromMillis(Math.max(now.getTime(), ...timerEnds))
		.plus({ hours: 6 })
		.toJSDate();
}

export function generateSessionCode() {
	return randomInt(0, 1_000_000).toString().padStart(6, '0');
}
