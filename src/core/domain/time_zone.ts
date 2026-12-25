import { IANAZone } from 'luxon';

export const defaultTimeZone = 'Europe/Paris';

/**
 * A browser may name a time zone this server does not know yet.
 */
export function knownTimeZone(name: string) {
	return IANAZone.isValidZone(name) ? name : defaultTimeZone;
}
