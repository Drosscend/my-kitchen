import { Head } from '@inertiajs/react';
import { AuthShell } from '~/components/auth_shell';
import { useTranslate } from '~/lib/translate';

export default function ConnectionError() {
	const t = useTranslate();

	return (
		<>
			<Head title={t('oauth.error.title')} />
			<AuthShell title={t('oauth.error.title')}>
				<p className="text-sm">{t('oauth.error.text')}</p>
			</AuthShell>
		</>
	);
}
