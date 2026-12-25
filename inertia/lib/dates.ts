import { usePage } from '@inertiajs/react';
import { DateTime } from 'luxon';

export function useDateFormat() {
	const { locale } = usePage().props;
	const read = (value: string) => DateTime.fromISO(value, { locale });

	return {
		day: (value: string) => read(value).toLocaleString({ day: 'numeric', month: 'short', year: 'numeric' }),
		dayOfYear: (value: string) => read(value).toLocaleString({ day: 'numeric', month: 'short' }),
		longDay: (value: string) => read(value).toLocaleString({ day: 'numeric', month: 'long', year: 'numeric' }),
	};
}

export function browserTimeZone() {
	return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
