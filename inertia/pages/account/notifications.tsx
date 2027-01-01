import { usePage } from '@inertiajs/react';
import { type Data } from '@generated/data';
import { client } from '~/client';
import { AccountNotifications } from '~/components/account_notifications';
import { AccountPage } from '~/components/account_page';
import { SettingsCard, SettingsLinkRow } from '~/components/settings';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	menu: Data.Identity.AccountMenu;
	notifications: Data.Notifications.NotificationSettings;
	isSharingKitchen: boolean;
	isThisDeviceNotified: boolean;
	vapidPublicKey: string | null;
}>;

export default function AccountNotificationsPage({
	menu,
	notifications,
	isSharingKitchen,
	isThisDeviceNotified,
	vapidPublicKey,
}: PageProps) {
	const t = useTranslate();
	const { household } = usePage().props;

	return (
		<AccountPage menu={menu} title={t('account.notifications.title')}>
			<AccountNotifications
				notifications={notifications}
				hasDevice={menu.notifiedDeviceCount > 0}
				isThisDeviceNotified={isThisDeviceNotified}
				vapidPublicKey={vapidPublicKey}
				isSharingKitchen={isSharingKitchen}
			/>
			{household && (
				<SettingsCard>
					<SettingsLinkRow
						href={client.urlFor('households.dates.show', { household: household.id })}
						label={t('households.warnings.title')}
						value={t('account.on_household_page')}
					/>
				</SettingsCard>
			)}
		</AccountPage>
	);
}
