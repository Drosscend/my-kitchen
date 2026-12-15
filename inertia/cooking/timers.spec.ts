import '@japa/assert'
import { test } from '@japa/runner'
import { computeTimers, hasRunningTimer, resetTimer, startTimer, stopTimer } from './timers.js'

const START = Date.UTC(2026, 11, 12, 18)

test.group('Cooking timers', () => {
  test('counts down to zero, then stops', ({ assert }) => {
    const timers = startTimer({}, 'rest', 60, START)

    assert.deepEqual(computeTimers(timers, START + 20_900), {
      rest: { remaining: 40, total: 60, isRunning: true },
    })
    assert.deepEqual(computeTimers(timers, START + 90_000), {
      rest: { remaining: 0, total: 60, isRunning: false },
    })
  })

  test('holds the remaining time while paused, then starts again from it', ({ assert }) => {
    const paused = stopTimer(startTimer({}, 'rest', 60, START), 'rest', START + 20_000)
    const resumed = startTimer(paused, 'rest', 60, START + 100_000)

    assert.deepEqual(computeTimers(paused, START + 100_000), {
      rest: { remaining: 40, total: 60, isRunning: false },
    })
    assert.equal(computeTimers(resumed, START + 110_000).rest.remaining, 30)
    assert.isTrue(computeTimers(resumed, START + 110_000).rest.isRunning)
  })

  test('leaves the timers of the other steps alone', ({ assert }) => {
    const timers = startTimer(startTimer({}, 'rest', 60, START), 'bake', 600, START)

    assert.sameMembers(Object.keys(timers), ['rest', 'bake'])
    assert.equal(computeTimers(stopTimer(timers, 'rest', START), START + 5_000).bake.remaining, 595)
    assert.deepEqual(Object.keys(resetTimer(timers, 'rest')), ['bake'])
    assert.deepEqual(stopTimer(timers, 'unknown', START), timers)
  })

  test('knows whether a timer is running', ({ assert }) => {
    const timers = startTimer({}, 'rest', 60, START)

    assert.isTrue(hasRunningTimer(timers))
    assert.isFalse(hasRunningTimer(stopTimer(timers, 'rest', START)))
    assert.isFalse(hasRunningTimer({}))
  })
})
