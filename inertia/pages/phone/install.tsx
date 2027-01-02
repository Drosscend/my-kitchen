import { Link, useRouter } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { DownloadIcon } from 'lucide-react';
import { useEffect, useEffectEvent } from 'react';
import { CenteredCard } from '~/components/centered_card';
import { InstallSteps } from '~/components/install_steps';
import { Button } from '~/components/ui/button';
import { useInstallPrompt } from '~/lib/install_prompt';
import { useTranslate } from '~/lib/translate';

export default function InstallApplication() {
	const t = useTranslate();
	const router = useRouter();
	const install = useInstallPrompt();

	const skipWhenInstalled = useEffectEvent(() => {
		if (window.matchMedia('(display-mode: standalone)').matches) {
			router.visit({ route: 'households.section', routeParams: { section: 'inventory' } }, { replace: true });
		}
	});

	useEffect(() => skipWhenInstalled(), []);

	return (
		<>
			<Head title={t('phone.install.title')} />
			<CenteredCard>
				<div className="mb-5 flex items-center gap-4">
					<img alt="" src="/apple-touch-icon.png" className="size-16 shrink-0 rounded-xl border" />
					<h1 className="text-2xl leading-tight">{t('phone.install.title')}</h1>
				</div>
				<InstallSteps />
				<div className="mt-6 flex flex-col gap-3">
					{install && (
						<Button size="lg" onClick={install}>
							<DownloadIcon data-icon="inline-start" />
							{t('phone.install.action')}
						</Button>
					)}
					<Button
						variant="outline"
						size="lg"
						render={<Link route="households.section" routeParams={{ section: 'inventory' }} />}
					>
						{t('phone.open')}
					</Button>
				</div>
			</CenteredCard>
		</>
	);
}
