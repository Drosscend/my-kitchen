import { addDays, formatISO, parseISO, today } from '#core/dates';

export function inDays(days: number) {
	return formatISO(addDays(parseISO(today()), days), { representation: 'date' });
}
