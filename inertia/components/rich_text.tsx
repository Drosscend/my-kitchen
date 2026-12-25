import { usePage } from '@inertiajs/react';
import { IntlMessageFormat, type PrimitiveType } from 'intl-messageformat';
import { Fragment, type ReactNode } from 'react';

interface RichTextProps {
	id: string;
	values?: Record<string, PrimitiveType | ReactNode | ((chunks: ReactNode[]) => ReactNode)>;
}

export function RichText({ id, values }: RichTextProps) {
	const { locale, translations } = usePage().props;
	const message = translations[id];

	if (message === undefined) {
		return id;
	}

	const parts = new IntlMessageFormat(message, locale).format<ReactNode>({
		strong: (chunks) => <strong>{chunks}</strong>,
		...values,
	});

	return [parts].flat().map((part, index) => <Fragment key={index}>{part}</Fragment>);
}
