import { Link, useRouter } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { CheckIcon, DownloadIcon, EllipsisVerticalIcon, ShareIcon, SquarePlusIcon } from 'lucide-react';
import { useEffect, useEffectEvent } from 'react';
import { CenteredCard } from '~/components/centered_card';
import { RichText } from '~/components/rich_text';
import { Button } from '~/components/ui/button';
import { isAppleMobile } from '~/lib/apple_mobile';
import { useInstallPrompt } from '~/lib/install_prompt';
import { useTranslate } from '~/lib/translate';

const APPLE_STEPS = [
	{ icon: ShareIcon, text: 'phone.install.apple.share' },
	{ icon: SquarePlusIcon, text: 'phone.install.apple.home_screen' },
	{ icon: CheckIcon, text: 'phone.install.apple.add' },
];

const ANDROID_STEPS = [
	{ icon: EllipsisVerticalIcon, text: 'phone.install.android.menu' },
	{ icon: SquarePlusIcon, text: 'phone.install.android.home_screen' },
	{ icon: CheckIcon, text: 'phone.install.android.install' },
];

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
				<ol>
					{(isAppleMobile() ? APPLE_STEPS : ANDROID_STEPS).map(({ icon: Icon, text }) => (
						<li key={text} className="flex min-h-17 items-center gap-4 border-t py-2.5">
							<span
								aria-hidden
								className="grid size-12 shrink-0 place-items-center rounded-lg border bg-muted text-primary"
							>
								<Icon className="size-6" />
							</span>
							<span className="text-lg leading-snug">
								<RichText id={text} />
							</span>
						</li>
					))}
				</ol>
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
