import '@japa/assert';
import { test } from '@japa/runner';
import {
	computeTimers,
	hasRunningTimer,
	resetTimer,
	startTimer,
	stopTimer,
	withTimerChange,
} from './cooking_timers.js';

const START = Date.UTC(2026, 11, 12, 18);
const RUNNING = withTimerChange({}, startTimer({}, 'rest', 60, START));

test.group('Cooking timers', () => {
	test('counts down to zero, then stops', ({ assert }) => {
		assert.deepEqual(computeTimers(RUNNING, START + 20_900), {
			rest: { remaining: 40, total: 60, isRunning: true },
		});
		assert.deepEqual(computeTimers(RUNNING, START + 90_000), {
			rest: { remaining: 0, total: 60, isRunning: false },
		});
	});

	test('holds the remaining time while paused, then starts again from it', ({ assert }) => {
		const paused = withTimerChange(RUNNING, stopTimer(RUNNING, 'rest', START + 20_000));
		const resumed = withTimerChange(paused, startTimer(paused, 'rest', 60, START + 100_000));

		assert.deepEqual(computeTimers(paused, START + 100_000), {
			rest: { remaining: 40, total: 60, isRunning: false },
		});
		assert.equal(computeTimers(resumed, START + 110_000).rest.remaining, 30);
		assert.isTrue(computeTimers(resumed, START + 110_000).rest.isRunning);
	});

	test('changes only the timer it is asked for', ({ assert }) => {
		const baking = startTimer(RUNNING, 'bake', 600, START);
		const both = withTimerChange(RUNNING, baking);

		assert.deepEqual(Object.keys(baking), ['bake']);
		assert.sameMembers(Object.keys(both), ['rest', 'bake']);
		assert.deepEqual(Object.keys(stopTimer(both, 'rest', START)), ['rest']);
		assert.deepEqual(Object.keys(withTimerChange(both, resetTimer('rest'))), ['bake']);
		assert.deepEqual(stopTimer(both, 'unknown', START), {});
	});

	test('knows whether a timer is running', ({ assert }) => {
		assert.isTrue(hasRunningTimer(RUNNING));
		assert.isFalse(hasRunningTimer(withTimerChange(RUNNING, stopTimer(RUNNING, 'rest', START))));
		assert.isFalse(hasRunningTimer({}));
	});
});
