import { DownloadIcon } from 'lucide-react';
import { InstallSteps } from '~/components/install_steps';
import { PhoneCode } from '~/components/phone_code';
import { ReadyPhoneDrawing } from '~/components/ready_phone_drawing';
import { Button } from '~/components/ui/button';
import { WelcomeStep } from '~/components/welcome_step';
import { useInstallPrompt } from '~/lib/install_prompt';
import { usesTouch } from '~/lib/touch';
import { useTranslate } from '~/lib/translate';
import { useDeviceName } from '~/lib/use_device_name';
import { useInventorySettings } from '~/lib/use_inventory_settings';
import { usePhoneCode } from '~/lib/use_phone_code';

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

export function WelcomePhone() {
	const t = useTranslate();
	const { tracksExpiry } = useInventorySettings();
	const install = useInstallPrompt();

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
		</WelcomeStep>
	);
}
