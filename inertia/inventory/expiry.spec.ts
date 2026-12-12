import '@japa/assert'
import { test } from '@japa/runner'
import { dateIn } from './expiry.js'

test.group('Expiry shortcuts', () => {
  test('gives {expected}')
    .with([
      { from: new Date(2026, 0, 31), duration: { months: 1 }, expected: '2026-02-28' },
      { from: new Date(2028, 0, 31), duration: { months: 1 }, expected: '2028-02-29' },
      { from: new Date(2026, 7, 31), duration: { months: 6 }, expected: '2027-02-28' },
      { from: new Date(2028, 1, 29), duration: { years: 1 }, expected: '2029-02-28' },
      { from: new Date(2026, 11, 12), duration: { months: 3 }, expected: '2027-03-12' },
      { from: new Date(2026, 11, 31), duration: { days: 3 }, expected: '2027-01-03' },
    ])
    .run(({ assert }, { from, duration, expected }) => {
      assert.equal(dateIn(duration, from), expected)
    })
})
