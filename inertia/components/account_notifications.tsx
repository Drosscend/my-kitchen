import { useRouter } from '@adonisjs/inertia/react';
import { BellPlusIcon, LockIcon, MailIcon, SmartphoneIcon } from 'lucide-react';
import { type Data } from '@generated/data';
import { SettingsCard } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { Switch } from '~/components/ui/switch';
import { useTranslate } from '~/lib/translate';
import { usePushSubscription } from '~/lib/use_push_subscription';

type Settings = Data.Notifications.NotificationSettings;

interface Subject {
	label: string;
	mail?: keyof Settings | 'always';
	push: keyof Settings;
}

export function AccountNotifications({
	notifications,
	hasDevice,
	isThisDeviceNotified,
	vapidPublicKey,
	isSharingKitchen,
}: {
	notifications: Settings;
	hasDevice: boolean;
	isThisDeviceNotified: boolean;
	/**
	 * Null while the server cannot notify a device.
	 */
	vapidPublicKey: string | null;
	isSharingKitchen: boolean;
}) {
	const t = useTranslate();
	const router = useRouter();
	const push = usePushSubscription();

	const subjects: Subject[] = [
		{ label: t('account.notifications.expiry'), mail: 'expiryMail', push: 'expiryPush' },
		{ label: t('account.notifications.invitations'), mail: 'always', push: 'invitationPush' },
		{ label: t('account.notifications.security'), mail: 'always', push: 'securityPush' },
		{ label: t('account.notifications.household'), push: 'householdPush' },
		{ label: t('account.notifications.cooking'), push: 'cookingPush' },
		...(isSharingKitchen
			? [{ label: t('account.notifications.household_cooking'), push: 'householdCookingPush' as const }]
			: []),
		{ label: t('account.notifications.announcements'), push: 'announcementPush' },
	];

	const shownSubjects = vapidPublicKey ? subjects : subjects.filter(({ mail }) => mail);

	function update(changes: Partial<Settings>) {
		router.visit(
			{ route: 'account.notifications.update' },
			{
				preserveScroll: true,
				preserveState: true,
				data: changes,
				optimistic: (props) => {
					// SAFETY: Only the account page renders these switches, from its `notifications` prop.
					const current = props.notifications as Settings;

					return { notifications: { ...current, ...changes } };
				},
			},
		);
	}

	return (
		<SettingsCard>
			<div className="px-4.5 pb-1.5 sm:px-6">
				<div
					data-devices={vapidPublicKey !== null}
					className="grid grid-cols-[minmax(0,1fr)_4.25rem] items-center data-[devices=true]:grid-cols-[minmax(0,1fr)_4.25rem_4.25rem] sm:data-[devices=true]:grid-cols-[minmax(0,1fr)_7rem_7rem]"
				>
					<div className="col-span-full grid min-h-14 grid-cols-subgrid items-center text-sm font-semibold text-muted-foreground">
						<span className="col-start-2 grid justify-items-center gap-0.5">
							<MailIcon aria-hidden className="size-4" />
							{t('account.notifications.mail')}
						</span>
						{vapidPublicKey && (
							<span className="grid justify-items-center gap-0.5">
								<SmartphoneIcon aria-hidden className="size-4" />
								{t('account.notifications.devices')}
							</span>
						)}
					</div>
					{shownSubjects.map(({ label, mail, push: pushSetting }) => (
						<div
							key={pushSetting}
							className="col-span-full grid min-h-13 grid-cols-subgrid items-center border-t border-dashed text-base leading-snug font-medium"
						>
							<span className="py-1.5 pr-2">{label}</span>
							{mail === 'always' && (
								<span className="justify-self-center text-muted-foreground">
									<LockIcon aria-hidden className="size-4" />
									<span className="sr-only">{t('account.notifications.always_mailed')}</span>
								</span>
							)}
							{mail && mail !== 'always' && (
								<Switch
									className="justify-self-center"
									aria-label={`${label} ${t('account.notifications.channel_email')}`}
									checked={notifications[mail]}
									onCheckedChange={(isOn) => update({ [mail]: isOn })}
								/>
							)}
							{vapidPublicKey && (
								<Switch
									className="col-start-3 justify-self-center"
									aria-label={`${label} ${t('account.notifications.channel_devices')}`}
									checked={hasDevice && notifications[pushSetting]}
									disabled={!hasDevice}
									onCheckedChange={(isOn) => update({ [pushSetting]: isOn })}
								/>
							)}
						</div>
					))}
				</div>
			</div>
			{vapidPublicKey && (
				<div className="p-4.5 empty:hidden sm:px-6">
					{push.support === 'blocked' && (
						<div className="rounded-lg bg-note-soon px-3.5 py-3">
							<p className="text-base leading-snug font-semibold">{t('account.notifications.blocked_title')}</p>
							<p className="text-sm text-muted-foreground">{t('account.notifications.blocked_description')}</p>
						</div>
					)}
					{push.support === 'install_app' && (
						<div className="rounded-lg bg-note-soon px-3.5 py-3">
							<p className="text-base leading-snug font-semibold">{t('account.notifications.install_title')}</p>
							<p className="text-sm text-muted-foreground">{t('account.notifications.install_description')}</p>
						</div>
					)}
					{push.support === 'available' && !isThisDeviceNotified && (
						<Button variant="outline" className="w-full" onClick={() => push.notifyThisDevice(vapidPublicKey)}>
							<BellPlusIcon data-icon="inline-start" />
							{t('account.notifications.notify_this_device')}
						</Button>
					)}
				</div>
			)}
		</SettingsCard>
	);
}
