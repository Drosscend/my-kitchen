import { DateTime } from 'luxon';

/**
 * `today` is the day of the account, so what the server and the page call today is the same.
 */
export function ageOf(createdAt: string, today: string) {
	const created = DateTime.fromISO(createdAt);
	const now = DateTime.fromISO(today);

	if (created.hasSame(now, 'day')) {
		return 'today';
	}

	return created.hasSame(now, 'week') ? 'this_week' : 'earlier';
}
