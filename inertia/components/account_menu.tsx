import { usePage } from '@inertiajs/react';
import { BellIcon, KeyRoundIcon, MonitorSmartphoneIcon, PlugIcon, ReceiptTextIcon } from 'lucide-react';
import { localeNames } from '#core/domain/locale';
import { type Data } from '@generated/data';
import { client } from '~/client';
import { Avatar } from '~/components/avatar';
import { SettingsCard } from '~/components/settings';
import { SettingsMenuIcon, SettingsMenuEntry, SettingsMenuLink } from '~/components/settings_menu';
import { useTranslate } from '~/lib/translate';

export function AccountMenu({
	name,
	email,
	locale,
	deviceCount,
	notifiedDeviceCount,
	assistantCount,
	receiptUsage,
}: Data.Identity.AccountMenu) {
	const t = useTranslate();
	const { component, props } = usePage();
	const { user } = props;

	return (
		<nav aria-label={t('account.title')} className="flex flex-col gap-3.5">
			<SettingsCard>
				<SettingsMenuLink
					href={client.urlFor('account.profile.show')}
					// A wide screen shows the profile until another section is opened.
					isCurrent={component === 'account/profile' || component === 'account/show'}
					icon={user && <Avatar name={user.avatar} className="size-10" />}
					label={t('account.profile')}
					value={t('account.menu.profile', { name, language: localeNames[locale] })}
				/>
				<SettingsMenuLink
					href={client.urlFor('account.connection.show')}
					isCurrent={component === 'account/connection'}
					icon={<SettingsMenuIcon icon={KeyRoundIcon} swatch="sage" />}
					label={t('account.sign_in')}
					value={email}
				/>
			</SettingsCard>
			<SettingsCard>
				<SettingsMenuLink
					href={client.urlFor('account.devices.show')}
					isCurrent={component === 'account/devices'}
					icon={<SettingsMenuIcon icon={MonitorSmartphoneIcon} swatch="cornflower" />}
					label={t('account.devices.title')}
					value={t('account.menu.devices', { count: deviceCount })}
				/>
				<SettingsMenuLink
					href={client.urlFor('account.notifications.show')}
					isCurrent={component === 'account/notifications'}
					icon={<SettingsMenuIcon icon={BellIcon} swatch="mustard" />}
					label={t('account.notifications.title')}
					value={t('account.menu.notifications', { count: notifiedDeviceCount })}
				/>
			</SettingsCard>
			<SettingsCard>
				<SettingsMenuLink
					href={client.urlFor('account.assistants.show')}
					isCurrent={component === 'account/assistants'}
					icon={<SettingsMenuIcon icon={PlugIcon} swatch="tomato" />}
					label={t('account.assistants.title')}
					value={t('account.menu.assistants', { count: assistantCount })}
				/>
				{receiptUsage && (
					<SettingsMenuEntry
						icon={<SettingsMenuIcon icon={ReceiptTextIcon} swatch="tomato" />}
						label={t('receipts.title')}
						value={t('receipts.usage', { ...receiptUsage })}
					/>
				)}
			</SettingsCard>
		</nav>
	);
}
