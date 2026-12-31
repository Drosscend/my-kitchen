import { Form } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { TriangleAlertIcon } from 'lucide-react';
import { AuthShell } from '~/components/auth_shell';
import { RichText } from '~/components/rich_text';
import { Button } from '~/components/ui/button';
import { trackEvent } from '~/lib/track_event';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	uid: string;
	clientName: string;
	redirectHost: string;
	isLocal: boolean;
}>;

export default function Authorize({ uid, clientName, redirectHost, isLocal }: PageProps) {
	const t = useTranslate();

	return (
		<>
			<Head title={t('oauth.authorize.page_title')} />
			<AuthShell title={t('oauth.authorize.title', { client: clientName })}>
				<div className="flex flex-col gap-5">
					<p className="text-sm">
						<RichText id="oauth.authorize.text" values={{ client: clientName }} />
					</p>
					<p className="text-sm text-muted-foreground">
						<RichText
							id="oauth.authorize.redirect"
							values={{
								host: redirectHost,
								strong: (chunks) => <strong className="break-all text-foreground">{chunks}</strong>,
							}}
						/>
					</p>
					{isLocal && (
						<p className="flex gap-2 rounded-md border border-warning bg-warning/15 p-3 text-sm text-warning-foreground">
							<TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
							{t('oauth.authorize.local')}
						</p>
					)}
					<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
						<Form
							route="oauth.authorization.deny"
							routeParams={{ uid }}
							onStart={() => trackEvent('assistant-deny', { client: clientName })}
						>
							{({ processing }) => (
								<Button type="submit" variant="ghost" size="lg" disabled={processing} className="w-full">
									{t('oauth.authorize.deny')}
								</Button>
							)}
						</Form>
						<Form
							route="oauth.authorization.approve"
							routeParams={{ uid }}
							onStart={() => trackEvent('assistant-authorize', { client: clientName })}
						>
							{({ processing }) => (
								<Button type="submit" size="lg" disabled={processing} className="w-full">
									{t('oauth.authorize.approve')}
								</Button>
							)}
						</Form>
					</div>
				</div>
			</AuthShell>
		</>
	);
}
