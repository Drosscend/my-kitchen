import { tz } from '@date-fns/tz';
import { differenceInCalendarDays, format, parseISO, setDefaultOptions } from 'date-fns';
import { fr } from 'date-fns/locale/fr';

/**
 * Every date-fns import goes through here, on the server as in the browser,
 * so none runs without the French defaults.
 */
setDefaultOptions({ locale: fr });

export * from 'date-fns';

/**
 * Days start at midnight in France, whatever the clock of the machine.
 */
export const inParis = tz('Europe/Paris');

export function today(at = new Date()) {
	return format(at, 'yyyy-MM-dd', { in: inParis });
}

export function daysUntil(on: string, from: string) {
	return differenceInCalendarDays(parseISO(on), parseISO(from));
}
