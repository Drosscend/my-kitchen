import { Link } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import {
	BellIcon,
	ChevronRightIcon,
	KeyRoundIcon,
	type LucideIcon,
	MonitorSmartphoneIcon,
	PlugIcon,
	ReceiptTextIcon,
	UserRoundIcon,
} from 'lucide-react';
import { localeNames } from '#core/domain/locale';
import { type Data } from '@generated/data';
import { SettingsCard } from '~/components/settings';
import { type Swatch } from '~/lib/swatch';
import { useTranslate } from '~/lib/translate';

interface AccountMenuEntryProps {
	icon: LucideIcon;
	swatch: Swatch;
	label: string;
	value: string;
}

function AccountMenuEntry({ icon: Icon, swatch, label, value }: AccountMenuEntryProps) {
	return (
		<>
			<span data-swatch={swatch} className="grid size-10 shrink-0 place-items-center rounded-lg bg-(--swatch)/30">
				<Icon aria-hidden className="size-5" />
			</span>
			<span className="min-w-0 flex-1">
				<span className="block text-base leading-snug font-semibold">{label}</span>
				<span className="block text-sm wrap-anywhere text-muted-foreground">{value}</span>
			</span>
		</>
	);
}

interface AccountMenuLinkProps extends AccountMenuEntryProps {
	route:
		| 'account.profile.show'
		| 'account.connection.show'
		| 'account.devices.show'
		| 'account.notifications.show'
		| 'account.assistants.show';
	isCurrent: boolean;
}

function AccountMenuLink({ route, isCurrent, ...entry }: AccountMenuLinkProps) {
	return (
		<Link
			route={route}
			aria-current={isCurrent ? 'page' : undefined}
			className="flex min-h-16 items-center gap-3 px-4.5 py-3 first:rounded-t-[inherit] last:rounded-b-[inherit] hover:bg-muted lg:aria-[current=page]:bg-note-ok"
		>
			<AccountMenuEntry {...entry} />
			<ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
		</Link>
	);
}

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
	const { component } = usePage();

	return (
		<nav aria-label={t('account.title')} className="flex flex-col gap-3.5">
			<SettingsCard>
				<AccountMenuLink
					route="account.profile.show"
					// A wide screen shows the profile until another section is opened.
					isCurrent={component === 'account/profile' || component === 'account/show'}
					icon={UserRoundIcon}
					swatch="sage"
					label={t('account.profile')}
					value={t('account.menu.profile', { name, language: localeNames[locale] })}
				/>
				<AccountMenuLink
					route="account.connection.show"
					isCurrent={component === 'account/connection'}
					icon={KeyRoundIcon}
					swatch="sage"
					label={t('account.sign_in')}
					value={email}
				/>
			</SettingsCard>
			<SettingsCard>
				<AccountMenuLink
					route="account.devices.show"
					isCurrent={component === 'account/devices'}
					icon={MonitorSmartphoneIcon}
					swatch="cornflower"
					label={t('account.devices.title')}
					value={t('account.menu.devices', { count: deviceCount })}
				/>
				<AccountMenuLink
					route="account.notifications.show"
					isCurrent={component === 'account/notifications'}
					icon={BellIcon}
					swatch="mustard"
					label={t('account.notifications.title')}
					value={t('account.menu.notifications', { count: notifiedDeviceCount })}
				/>
			</SettingsCard>
			<SettingsCard>
				<AccountMenuLink
					route="account.assistants.show"
					isCurrent={component === 'account/assistants'}
					icon={PlugIcon}
					swatch="tomato"
					label={t('account.assistants.title')}
					value={t('account.menu.assistants', { count: assistantCount })}
				/>
				{receiptUsage && (
					<div className="flex min-h-16 items-center gap-3 px-4.5 py-3">
						<AccountMenuEntry
							icon={ReceiptTextIcon}
							swatch="tomato"
							label={t('receipts.title')}
							value={t('receipts.usage', { ...receiptUsage })}
						/>
					</div>
				)}
			</SettingsCard>
		</nav>
	);
}
