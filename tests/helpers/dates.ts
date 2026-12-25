import { DateTime } from 'luxon';
import { today } from '#core/dates';
import { defaultTimeZone } from '#core/domain/time_zone';

export function inDays(days: number) {
	return DateTime.fromISO(today(defaultTimeZone)).plus({ days }).toFormat('yyyy-MM-dd');
}
