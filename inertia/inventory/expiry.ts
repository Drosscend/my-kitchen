import { add, format, formatISO, isSameYear, parseISO, subDays, type Duration } from '#utils/dates';
import { type Batch } from '~/inventory/catalog';

function soonLabel(daysLeft: number) {
	if (daysLeft === 0) {
		return "Aujourd'hui";
	}

	return daysLeft === 1 ? 'Demain' : `Dans ${daysLeft} j`;
}

/**
 * The year shows only outside the current one. The current year comes
 * from the server's `daysLeft`, not from the browser clock.
 */
function formatExpiryDate(expiresOn: string, daysLeft: number) {
	const date = parseISO(expiresOn);

	return format(date, isSameYear(date, subDays(date, daysLeft)) ? 'd MMM' : 'd MMM yyyy');
}

export function dateIn(duration: Duration, today: string) {
	return formatISO(add(parseISO(today), duration), { representation: 'date' });
}

/**
 * What a row says about its most urgent batch.
 */
export function expiryLabel({
	expiryStatus,
	expiresOn,
	daysLeft,
}: Pick<Batch, 'expiryStatus' | 'expiresOn' | 'daysLeft'>) {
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
			return formatExpiryDate(expiresOn, daysLeft);
	}
}
