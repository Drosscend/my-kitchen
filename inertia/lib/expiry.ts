import { DateTime, type DurationLikeObject } from 'luxon';
import { type Batch } from '~/lib/catalog';
import { type Translate } from '~/lib/translate';

function soonLabel(daysLeft: number, t: Translate) {
	if (daysLeft === 0) {
		return t('expiry.today');
	}

	return daysLeft === 1 ? t('expiry.tomorrow') : t('expiry.in_days', { count: daysLeft });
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
	t: Translate,
	locale: string,
) {
	if (expiresOn === null || daysLeft === null) {
		return t('expiry.no_date');
	}

	switch (expiryStatus) {
		case 'expired':
			return t('expiry.expired');
		case 'check':
			return t('expiry.check');
		case 'soon':
			return soonLabel(daysLeft, t);
		default:
			return formatExpiryDate(expiresOn, daysLeft, locale);
	}
}
