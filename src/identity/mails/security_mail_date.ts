import { format, inParis } from '#utils/dates';

export function formatSecurityMailDate(date: Date) {
	return format(date, "EEEE d MMMM yyyy 'à' HH:mm", { in: inParis });
}
