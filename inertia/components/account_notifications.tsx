import { useRouter } from '@adonisjs/inertia/react';
import { BellPlusIcon, LockIcon, MailIcon, MonitorIcon, SendIcon, SmartphoneIcon, Trash2Icon } from 'lucide-react';
import { type Data } from '@generated/data';
import { SettingsCard } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { Switch } from '~/components/ui/switch';
import { useDateFormat } from '~/lib/dates';
import { withItemRemoved } from '~/lib/optimistic';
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

interface AccountNotificationsDeviceProps {
	device: Data.Notifications.PushDevice;
	isThisDevice: boolean;
	onRemove: () => void;
}

function AccountNotificationsDevice({ device, isThisDevice, onRemove }: AccountNotificationsDeviceProps) {
	const router = useRouter();
	const t = useTranslate();
	const date = useDateFormat();
	const browser = device.browser ?? t('account.unknown_browser');
	const name = device.system ? t('account.device', { browser, system: device.system }) : browser;

	return (
		<li className="flex min-h-14 items-center gap-3 rounded-lg bg-muted py-2 pr-2 pl-3.5">
			{device.isMobile ? (
				<SmartphoneIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
			) : (
				<MonitorIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
			)}
			<div className="min-w-0 flex-1">
				<p className="text-base leading-snug font-semibold">{name}</p>
				<p className="text-sm text-muted-foreground">
					{t(isThisDevice ? 'account.notifications.this_device_added' : 'account.notifications.device_added', {
						day: date.day(device.createdAt),
					})}
				</p>
			</div>
			<Button
				variant="ghost"
				className="text-muted-foreground max-sm:size-9 max-sm:px-0"
				aria-label={t('account.notifications.test_device', { name })}
				onClick={() =>
					router.visit(
						{ route: 'account.push_devices.test', routeParams: { id: device.id } },
						{ preserveScroll: true, preserveState: true },
					)
				}
			>
				<SendIcon />
				<span className="max-sm:hidden">{t('account.notifications.test')}</span>
			</Button>
			<Button
				variant="ghost"
				size="icon"
				aria-label={t('account.notifications.remove_device', { name })}
				onClick={onRemove}
			>
				<Trash2Icon className="text-muted-foreground" />
			</Button>
		</li>
	);
}

export function AccountNotifications({
	push,
	notifications,
	pushDevices,
	vapidPublicKey,
	isSharingKitchen,
}: {
	push: ReturnType<typeof usePushSubscription>;
	notifications: Data.Notifications.NotificationSettings;
	pushDevices: Data.Notifications.PushDevice[];
	vapidPublicKey: string | null;
	isSharingKitchen: boolean;
}) {
	const t = useTranslate();
	const router = useRouter();
	const hasDevice = pushDevices.length > 0;
	const isThisDeviceAdded = pushDevices.some((device) => device.endpoint === push.endpoint);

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

	async function addThisDevice(publicKey: string) {
		const subscription = await push.subscribe(publicKey);

		if (subscription) {
			router.visit(
				{ route: 'account.push_devices.store' },
				{ preserveScroll: true, preserveState: true, data: subscription },
			);
		}
	}

	async function removeDevice(device: Data.Notifications.PushDevice) {
		if (device.endpoint === push.endpoint) {
			await push.unsubscribe();
		}

		router.visit(
			{ route: 'account.push_devices.destroy', routeParams: { id: device.id } },
			{ preserveScroll: true, preserveState: true, optimistic: withItemRemoved('pushDevices', device.id) },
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
					{vapidPublicKey && (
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

				{vapidPublicKey && (
					<div className="flex flex-col gap-2.5">
						<h3 className="text-base">{t('account.notifications.devices')}</h3>
						{hasDevice && (
							<ul className="flex flex-col gap-2">
								{pushDevices.map((device) => (
									<AccountNotificationsDevice
										key={device.id}
										device={device}
										isThisDevice={device.endpoint === push.endpoint}
										onRemove={() => removeDevice(device)}
									/>
								))}
							</ul>
						)}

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
						{push.support === 'available' && !isThisDeviceAdded && (
							<Button variant="outline" className="w-full" onClick={() => addThisDevice(vapidPublicKey)}>
								<BellPlusIcon data-icon="inline-start" />
								{t('account.notifications.add_device')}
							</Button>
						)}
					</div>
				)}
			</div>
		</SettingsCard>
	);
}
