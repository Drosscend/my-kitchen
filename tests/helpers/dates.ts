import { addDays, formatISO, parseISO, today } from '#utils/dates';

export function inDays(days: number) {
	return formatISO(addDays(parseISO(today()), days), { representation: 'date' });
}
