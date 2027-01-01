import { type Data } from '@generated/data';
import { AccountDevices } from '~/components/account_devices';
import { AccountPage } from '~/components/account_page';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	menu: Data.Identity.AccountMenu;
	devices: Data.Notifications.Device[];
	vapidPublicKey: string | null;
}>;

export default function AccountDevicesPage({ menu, devices, vapidPublicKey }: PageProps) {
	const t = useTranslate();

	return (
		<AccountPage menu={menu} title={t('account.devices.title')}>
			<AccountDevices devices={devices} vapidPublicKey={vapidPublicKey} />
		</AccountPage>
	);
}
