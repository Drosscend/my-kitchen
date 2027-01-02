import { type ReactElement } from 'react';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { PhoneCode } from '~/components/phone_code';
import { ReadyPhoneDrawing } from '~/components/ready_phone_drawing';
import { Button } from '~/components/ui/button';
import { DialogClose, DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { useTranslate } from '~/lib/translate';
import { useDeviceName } from '~/lib/use_device_name';
import { usePhoneCode } from '~/lib/use_phone_code';

function ConnectPhone() {
	const t = useTranslate();
	const deviceName = useDeviceName();
	const { state, renew } = usePhoneCode();

	if (state.status === 'used') {
		return (
			<>
				<DialogHeader role="alert" className="items-center gap-4 pt-4 text-center">
					<ReadyPhoneDrawing />
					<DialogTitle className="text-2xl font-extrabold">{t('phone.ready')}</DialogTitle>
					<p className="text-base text-muted-foreground">{deviceName(state.phone)}</p>
				</DialogHeader>
				<DialogClose render={<Button size="lg" />}>{t('phone.done')}</DialogClose>
			</>
		);
	}

	return (
		<>
			<DialogHeader>
				<DialogTitle className="px-7 text-center text-xl leading-tight font-extrabold">{t('phone.scan')}</DialogTitle>
			</DialogHeader>
			<PhoneCode state={state} onRenew={renew} />
		</>
	);
}

export function ConnectPhoneDialog({ trigger }: { trigger: ReactElement }) {
	return (
		<DialogSheet>
			<DialogTrigger render={trigger} />
			<DialogSheetContent className="text-center">
				<ConnectPhone />
			</DialogSheetContent>
		</DialogSheet>
	);
}
