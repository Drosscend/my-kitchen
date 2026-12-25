import { DateTime, type DurationLikeObject } from 'luxon';
import { type Batch } from '~/lib/catalog';

function soonLabel(daysLeft: number) {
	if (daysLeft === 0) {
		return "Aujourd'hui";
	}

	return daysLeft === 1 ? 'Demain' : `Dans ${daysLeft} j`;
}

/**
 * The current year comes from the `daysLeft` of the server, not from the browser clock.
 */
function formatExpiryDate(expiresOn: string, daysLeft: number, locale: string) {
	const date = DateTime.fromISO(expiresOn, { locale });
	const isCurrentYear = date.hasSame(date.minus({ days: daysLeft }), 'year');

	return date.toLocaleString({ day: 'numeric', month: 'short', year: isCurrentYear ? undefined : 'numeric' });
}

export function dateIn(duration: DurationLikeObject, today: string) {
	return DateTime.fromISO(today).plus(duration).toFormat('yyyy-MM-dd');
}

export function expiryLabel(
	{ expiryStatus, expiresOn, daysLeft }: Pick<Batch, 'expiryStatus' | 'expiresOn' | 'daysLeft'>,
	locale: string,
) {
	if (expiresOn === null || daysLeft === null) {
		return 'Sans date';
	}

	switch (expiryStatus) {
		case 'expired':
			return 'Périmé';
		case 'check':
			return 'À vérifier';
		case 'soon':
			return soonLabel(daysLeft);
		default:
			return formatExpiryDate(expiresOn, daysLeft, locale);
	}
}
