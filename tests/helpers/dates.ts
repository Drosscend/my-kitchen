import { DateTime } from 'luxon';
import { today } from '#core/dates';

export function inDays(days: number) {
	return DateTime.fromISO(today()).plus({ days }).toFormat('yyyy-MM-dd');
}
