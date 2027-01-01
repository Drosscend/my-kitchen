import { useRouter } from '@adonisjs/inertia/react';
import { BellPlusIcon, LockIcon, MailIcon, SmartphoneIcon } from 'lucide-react';
import { type Data } from '@generated/data';
import { SettingsCard } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { Switch } from '~/components/ui/switch';
import { useTranslate } from '~/lib/translate';
import { type usePushSubscription } from '~/lib/use_push_subscription';

function AccountNotificationsSwitch({
	label,
	channel,
	checked,
	disabled,
	onCheckedChange,
}: {
	label: string;
	channel: string;
	checked: boolean;
	disabled?: boolean;
	onCheckedChange: (checked: boolean) => void;
}) {
	return (
		<div className="flex min-h-12 items-center gap-3 border-t border-dashed text-base font-medium">
			<span className="flex-1">{label}</span>
			<Switch
				aria-label={`${label} ${channel}`}
				checked={checked}
				disabled={disabled}
				onCheckedChange={onCheckedChange}
			/>
		</div>
	);
}

function AccountNotificationsAlways({ label }: { label: string }) {
	const t = useTranslate();

	return (
		<div className="flex min-h-12 items-center gap-3 border-t border-dashed text-base font-medium">
			<span className="flex-1">{label}</span>
			<span className="flex items-center gap-1 text-sm font-semibold text-muted-foreground">
				<LockIcon aria-hidden className="size-3.5" />
				{t('account.notifications.always')}
			</span>
		</div>
	);
}

export function AccountNotifications({
	push,
	notifications,
	devices,
	onNotifyThisDevice,
	isSharingKitchen,
}: {
	push: ReturnType<typeof usePushSubscription>;
	notifications: Data.Notifications.NotificationSettings;
	devices: Data.Notifications.Device[];
	onNotifyThisDevice: (() => void) | null;
	isSharingKitchen: boolean;
}) {
	const t = useTranslate();
	const router = useRouter();
	const hasDevice = devices.some((device) => device.isNotified);
	const isThisDeviceNotified = devices.some((device) => device.isCurrent && device.isNotified);

	function update(changes: Partial<Data.Notifications.NotificationSettings>) {
		router.visit(
			{ route: 'account.notifications.update' },
			{
				preserveScroll: true,
				preserveState: true,
				data: changes,
				optimistic: (props) => {
					// SAFETY: Only the account page renders these switches, from its `notifications` prop.
					const current = props.notifications as Data.Notifications.NotificationSettings;

					return { notifications: { ...current, ...changes } };
				},
			},
		);
	}

	return (
		<SettingsCard>
			<div className="flex flex-col gap-6 p-4.5 sm:px-6 sm:py-5.5">
				<div className="grid grid-cols-[repeat(auto-fit,minmax(14.5rem,1fr))] gap-x-10 gap-y-5">
					<div>
						<h3 className="mb-1.5 flex items-center gap-2 text-base">
							<MailIcon aria-hidden className="size-4 text-muted-foreground" />
							{t('account.notifications.by_email')}
						</h3>
						<AccountNotificationsSwitch
							label={t('account.notifications.expiry')}
							channel={t('account.notifications.channel_email')}
							checked={notifications.expiryMail}
							onCheckedChange={(expiryMail) => update({ expiryMail })}
						/>
						<AccountNotificationsAlways label={t('account.notifications.invitations')} />
						<AccountNotificationsAlways label={t('account.notifications.security')} />
					</div>
					{onNotifyThisDevice && (
						<div>
							<h3 className="mb-1.5 flex items-center gap-2 text-base">
								<SmartphoneIcon aria-hidden className="size-4 text-muted-foreground" />
								{t('account.notifications.on_devices')}
							</h3>
							<AccountNotificationsSwitch
								label={t('account.notifications.expiry')}
								channel={t('account.notifications.channel_devices')}
								checked={hasDevice && notifications.expiryPush}
								disabled={!hasDevice}
								onCheckedChange={(expiryPush) => update({ expiryPush })}
							/>
							<AccountNotificationsSwitch
								label={t('account.notifications.invitations')}
								channel={t('account.notifications.channel_devices')}
								checked={hasDevice && notifications.invitationPush}
								disabled={!hasDevice}
								onCheckedChange={(invitationPush) => update({ invitationPush })}
							/>
							<AccountNotificationsSwitch
								label={t('account.notifications.household')}
								channel={t('account.notifications.channel_devices')}
								checked={hasDevice && notifications.householdPush}
								disabled={!hasDevice}
								onCheckedChange={(householdPush) => update({ householdPush })}
							/>
							<AccountNotificationsSwitch
								label={t('account.notifications.cooking')}
								channel={t('account.notifications.channel_devices')}
								checked={hasDevice && notifications.cookingPush}
								disabled={!hasDevice}
								onCheckedChange={(cookingPush) => update({ cookingPush })}
							/>
							{isSharingKitchen && (
								<AccountNotificationsSwitch
									label={t('account.notifications.household_cooking')}
									channel={t('account.notifications.channel_devices')}
									checked={hasDevice && notifications.householdCookingPush}
									disabled={!hasDevice}
									onCheckedChange={(householdCookingPush) => update({ householdCookingPush })}
								/>
							)}
							<AccountNotificationsSwitch
								label={t('account.notifications.announcements')}
								channel={t('account.notifications.channel_devices')}
								checked={hasDevice && notifications.announcementPush}
								disabled={!hasDevice}
								onCheckedChange={(announcementPush) => update({ announcementPush })}
							/>
							<AccountNotificationsSwitch
								label={t('account.notifications.security')}
								channel={t('account.notifications.channel_devices')}
								checked={hasDevice && notifications.securityPush}
								disabled={!hasDevice}
								onCheckedChange={(securityPush) => update({ securityPush })}
							/>
						</div>
					)}
				</div>

				{onNotifyThisDevice && (
					<>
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
							<Button variant="outline" className="w-full" onClick={onNotifyThisDevice}>
								<BellPlusIcon data-icon="inline-start" />
								{t('account.notifications.notify_this_device')}
							</Button>
						)}
					</>
				)}
			</div>
		</SettingsCard>
	);
}
