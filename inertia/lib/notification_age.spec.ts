import '@japa/assert';
import { test } from '@japa/runner';
import { ageOf } from './notification_age.js';

test.group('Age of a notification', () => {
	test('follows the days and the weeks of the calendar', ({ assert }) => {
		const wednesday = '2026-12-30';

		assert.equal(ageOf('2026-12-30T00:00', wednesday), 'today');
		assert.equal(ageOf('2026-12-29T23:59', wednesday), 'this_week');
		assert.equal(ageOf('2026-12-28T00:00', wednesday), 'this_week');
		assert.equal(ageOf('2026-12-27T23:59', wednesday), 'earlier');
	});
});
