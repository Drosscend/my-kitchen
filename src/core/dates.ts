import { DateTime } from 'luxon';

/**
 * Days start at midnight where the person lives, whatever the clock of the machine.
 */
export function today(timeZone: string, at = new Date()) {
	return DateTime.fromJSDate(at, { zone: timeZone }).toFormat('yyyy-MM-dd');
}

export function daysUntil(on: string, from: string) {
	return DateTime.fromISO(on, { zone: 'utc' }).diff(DateTime.fromISO(from, { zone: 'utc' }), 'days').days;
}
