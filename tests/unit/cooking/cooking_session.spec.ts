import { test } from '@japa/runner';
import { applyUpdate, INITIAL_STATE, sessionExpiry } from '#cooking/domain/cooking_session';

const NOW = new Date('2026-12-21T18:00:00Z');
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const STEPS = [
	{ ref: 'mix', title: null, content: 'Mélanger', timerSeconds: 60 },
	{ ref: 'rest', title: null, content: 'Laisser lever', timerSeconds: 12 * 3600 },
	{ ref: 'bake', title: null, content: 'Cuire', timerSeconds: null },
];

const MIX = { total: 60, startedAt: NOW.getTime() };
const REST = { total: 12 * 3600, startedAt: NOW.getTime() - HOUR };

test.group('Cooking session state', () => {
	test('keeps the step between the ingredient screen and the last step', ({ assert }) => {
		assert.equal(applyUpdate(INITIAL_STATE, { currentStepIndex: -5 }, STEPS, NOW).currentStepIndex, -1);
		assert.equal(applyUpdate(INITIAL_STATE, { currentStepIndex: 9 }, STEPS, NOW).currentStepIndex, 2);
	});

	test('changes only the timers of the update', ({ assert }) => {
		const mixing = applyUpdate(INITIAL_STATE, { activeTimers: { mix: MIX } }, STEPS, NOW);
		const both = applyUpdate(mixing, { activeTimers: { rest: REST } }, STEPS, NOW);
		const reset = applyUpdate(both, { activeTimers: { mix: null } }, STEPS, NOW);

		assert.deepEqual(both.activeTimers, { mix: MIX, rest: REST });
		assert.deepEqual(reset.activeTimers, { rest: REST });
	});

	test('holds a timer to its step and to the clock of the server', ({ assert }) => {
		const state = applyUpdate(
			INITIAL_STATE,
			{
				activeTimers: {
					mix: { total: 9999, startedAt: NOW.getTime() + HOUR },
					bake: MIX,
					other: MIX,
				},
			},
			STEPS,
			NOW,
		);

		assert.deepEqual(state.activeTimers, { mix: { total: 60, startedAt: NOW.getTime() } });
	});

	test('lives six hours after its last change, or after its last running timer', ({ assert }) => {
		const sessionWith = (activeTimers: typeof INITIAL_STATE.activeTimers) => ({ ...INITIAL_STATE, activeTimers });
		const inSixHours = new Date(NOW.getTime() + 6 * HOUR);

		assert.deepEqual(sessionExpiry(INITIAL_STATE, NOW), inSixHours);
		assert.deepEqual(sessionExpiry(sessionWith({ mix: { ...MIX, startedAt: 0 } }), NOW), inSixHours);
		assert.deepEqual(sessionExpiry(sessionWith({ rest: { ...REST, pausedRemaining: 60 } }), NOW), inSixHours);
		assert.deepEqual(sessionExpiry(sessionWith({ mix: MIX, rest: REST }), NOW), new Date(NOW.getTime() + 17 * HOUR));
	});
});
