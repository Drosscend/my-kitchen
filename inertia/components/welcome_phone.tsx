import { usePage } from '@inertiajs/react';
import { BellPlusIcon, DownloadIcon } from 'lucide-react';
import { InstallSteps } from '~/components/install_steps';
import { PhoneCode } from '~/components/phone_code';
import { ReadyPhoneDrawing } from '~/components/ready_phone_drawing';
import { RichText } from '~/components/rich_text';
import { Button } from '~/components/ui/button';
import { WelcomeDone, WelcomeStep } from '~/components/welcome_step';
import { isInstalled, useInstallPrompt } from '~/lib/install_prompt';
import { usesTouch } from '~/lib/touch';
import { useTranslate } from '~/lib/translate';
import { useDeviceName } from '~/lib/use_device_name';
import { useInventorySettings } from '~/lib/use_inventory_settings';
import { usePhoneCode } from '~/lib/use_phone_code';
import { usePushSubscription } from '~/lib/use_push_subscription';

function PhoneCodeCard() {
	const t = useTranslate();
	const deviceName = useDeviceName();
	const { state, renew } = usePhoneCode();

	return (
		<div className="mx-auto flex min-h-80 w-full max-w-80 flex-col justify-center gap-5 pinned bg-card p-6 text-center">
			{state.status === 'used' ? (
				<div role="alert" className="flex flex-col items-center gap-3">
					<ReadyPhoneDrawing />
					<p className="text-2xl font-extrabold">{t('phone.ready')}</p>
					<p className="text-base text-muted-foreground">{deviceName(state.phone)}</p>
				</div>
			) : (
				<PhoneCode state={state} onRenew={renew} />
			)}
		</div>
	);
}

function PhoneNotifications({ vapidPublicKey, isNotified }: { vapidPublicKey: string; isNotified: boolean }) {
	const t = useTranslate();
	const push = usePushSubscription();

	if (isNotified) {
		return <WelcomeDone>{t('welcome.phone.notified')}</WelcomeDone>;
	}

	switch (push.support) {
		case 'available':
			return (
				<Button variant="outline" size="lg" onClick={() => push.notifyThisDevice(vapidPublicKey)}>
					<BellPlusIcon data-icon="inline-start" />
					{t('welcome.phone.notify')}
				</Button>
			);
		case 'install_app':
			return (
				<p className="text-base">
					<RichText id="welcome.phone.install_first" />
				</p>
			);
		case 'blocked':
			return (
				<p className="text-base">
					<strong>{t('account.notifications.blocked_title')}</strong> {t('account.notifications.blocked_description')}
				</p>
			);
		case 'checking':
		case 'unsupported':
			return null;
	}
}

export function WelcomePhone({ isNotified }: { isNotified: boolean }) {
	const t = useTranslate();
	const { vapidPublicKey } = usePage().props;
	const { tracksExpiry } = useInventorySettings();
	const install = useInstallPrompt();
	const notificationsTitle = t(tracksExpiry ? 'welcome.phone.reminders' : 'welcome.phone.news');

	if (!usesTouch()) {
		return (
			<WelcomeStep
				title={t('welcome.phone.computer_title')}
				lead="welcome.phone.computer_lead"
				tips={['welcome.phone.tip_store', `welcome.phone.${tracksExpiry ? 'tip_reminders' : 'tip_household'}`]}
				scene={<PhoneCodeCard />}
			/>
		);
	}

	if (isInstalled() && vapidPublicKey) {
		return (
			<WelcomeStep title={notificationsTitle}>
				<PhoneNotifications vapidPublicKey={vapidPublicKey} isNotified={isNotified} />
			</WelcomeStep>
		);
	}

	return (
		<WelcomeStep title={t('welcome.phone.phone_title')} lead="welcome.phone.phone_lead">
			<div className="rounded-xl border bg-card px-4 *:[ol]:*:first:border-t-0">
				<InstallSteps />
			</div>
			{install && (
				<Button size="lg" onClick={install}>
					<DownloadIcon data-icon="inline-start" />
					{t('phone.install.action')}
				</Button>
			)}
			{vapidPublicKey && (
				<>
					<h2 className="mt-2 text-2xl">{notificationsTitle}</h2>
					<PhoneNotifications vapidPublicKey={vapidPublicKey} isNotified={isNotified} />
				</>
			)}
		</WelcomeStep>
	);
}
