import { usePage } from '@inertiajs/react';
import { IntlMessageFormat, type PrimitiveType } from 'intl-messageformat';

export type Translate = ReturnType<typeof useTranslate>;

export function useTranslate() {
	const { locale, translations } = usePage().props;

	return (identifier: string, values?: Record<string, PrimitiveType>) => {
		const message = translations[identifier];

		if (message === undefined) {
			return identifier;
		}

		return String(new IntlMessageFormat(message, locale).format(values));
	};
}
