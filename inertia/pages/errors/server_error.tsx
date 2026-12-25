import { Head } from '@inertiajs/react';
import { ErrorPage } from '~/components/error_page';
import { useTranslate } from '~/lib/translate';

export default function ServerError() {
	const t = useTranslate();

	return (
		<>
			<Head title={t('errors.server_error.page_title')} />
			<ErrorPage status="500" title={t('errors.server_error.title')} />
		</>
	);
}
