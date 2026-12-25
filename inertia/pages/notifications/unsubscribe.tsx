import { Form } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { AuthShell } from '~/components/auth_shell';
import { PublicLink } from '~/components/public_link';
import { Button } from '~/components/ui/button';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{ token: string; isSubscribed: boolean }>;

export default function Unsubscribe({ token, isSubscribed }: PageProps) {
	const t = useTranslate();

	if (!isSubscribed) {
		return (
			<>
				<Head title={t('unsubscribe.done.title')} />
				<AuthShell title={t('unsubscribe.done.title')}>
					<p className="text-sm">{t('unsubscribe.done.text')}</p>
					<Button size="lg" className="mt-6 w-full" render={<PublicLink page="home" />}>
						{t('common.back_home')}
					</Button>
				</AuthShell>
			</>
		);
	}

	return (
		<>
			<Head title={t('unsubscribe.page_title')} />
			<AuthShell title={t('unsubscribe.title')}>
				<Form route="notifications.unsubscribe" routeParams={{ token }}>
					{({ processing }) => (
						<Button type="submit" size="lg" disabled={processing} className="w-full">
							{t('unsubscribe.submit')}
						</Button>
					)}
				</Form>
			</AuthShell>
		</>
	);
}
