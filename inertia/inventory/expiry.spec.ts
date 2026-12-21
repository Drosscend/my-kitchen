import '@japa/assert';
import { test } from '@japa/runner';
import { dateIn } from './expiry.js';

test.group('Expiry shortcuts', () => {
	test('gives {expected}')
		.with([
			{ from: '2026-01-31', duration: { months: 1 }, expected: '2026-02-28' },
			{ from: '2028-01-31', duration: { months: 1 }, expected: '2028-02-29' },
			{ from: '2026-08-31', duration: { months: 6 }, expected: '2027-02-28' },
			{ from: '2028-02-29', duration: { years: 1 }, expected: '2029-02-28' },
			{ from: '2026-12-12', duration: { months: 3 }, expected: '2027-03-12' },
			{ from: '2026-12-31', duration: { days: 3 }, expected: '2027-01-03' },
		])
		.run(({ assert }, { from, duration, expected }) => {
			assert.equal(dateIn(duration, from), expected);
		});
});
