import { Head } from '@inertiajs/react';
import { ErrorPage } from '~/components/error_page';
import { useTranslate } from '~/lib/translate';

export default function NotFound() {
	const t = useTranslate();

	return (
		<>
			<Head title={t('errors.not_found.page_title')} />
			<ErrorPage status="404" title={t('errors.not_found.title')} />
		</>
	);
}
