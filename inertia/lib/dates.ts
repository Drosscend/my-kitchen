import { usePage } from '@inertiajs/react';
import { DateTime } from 'luxon';
import { capitalize } from '#core/text';

export function useDateFormat() {
	const { locale } = usePage().props;
	const read = (value: string) => DateTime.fromISO(value, { locale });

	return {
		day: (value: string) => read(value).toLocaleString({ day: 'numeric', month: 'short', year: 'numeric' }),
		dayOfYear: (value: string) => read(value).toLocaleString({ day: 'numeric', month: 'short' }),
		weekday: (value: string) => read(value).toLocaleString({ weekday: 'short', day: 'numeric', month: 'short' }),
		time: (value: string) => read(value).toLocaleString({ hour: 'numeric', minute: '2-digit' }),
		dayName: (value: string) => read(value).toLocaleString({ weekday: 'short' }),
		month: (value: string) => capitalize(read(value).toLocaleString({ month: 'long', year: 'numeric' })),
		monthName: (value: string) => read(value).toLocaleString({ month: 'long' }),
		shortMonth: (value: string) => read(value).toLocaleString({ month: 'short' }),
		narrowMonth: (value: string) => read(value).toLocaleString({ month: 'narrow' }),
		longDay: (value: string) => read(value).toLocaleString({ day: 'numeric', month: 'long', year: 'numeric' }),
	};
}

export function browserTimeZone() {
	return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
