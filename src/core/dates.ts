import { DateTime } from 'luxon';

/**
 * Days start at midnight in France, whatever the clock of the machine.
 */
export const kitchenTimeZone = 'Europe/Paris';

export function today(at = new Date()) {
	return DateTime.fromJSDate(at, { zone: kitchenTimeZone }).toFormat('yyyy-MM-dd');
}

export function daysUntil(on: string, from: string) {
	return DateTime.fromISO(on, { zone: 'utc' }).diff(DateTime.fromISO(from, { zone: 'utc' }), 'days').days;
}
