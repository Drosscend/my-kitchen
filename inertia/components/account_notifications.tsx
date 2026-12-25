import { useRouter } from '@adonisjs/inertia/react';
import { BellPlusIcon, LockIcon, MailIcon, MonitorIcon, SendIcon, SmartphoneIcon, Trash2Icon } from 'lucide-react';
import { format } from '#core/dates';
import { type Data } from '@generated/data';
import { SettingsCard } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { Switch } from '~/components/ui/switch';
import { useTranslate } from '~/lib/translate';
import { type usePushSubscription } from '~/lib/use_push_subscription';

function formatDate(value: string) {
	return format(value, 'd MMM yyyy');
}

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
		<div className="flex min-h-12 items-center gap-3 border-t border-dashed text-[15px] font-medium">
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

interface AccountNotificationsDeviceProps {
	device: Data.Notifications.PushDevice;
	isThisDevice: boolean;
	onRemove: () => void;
}

function AccountNotificationsDevice({ device, isThisDevice, onRemove }: AccountNotificationsDeviceProps) {
	const router = useRouter();
	const t = useTranslate();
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
				<p className="text-[15px] leading-snug font-semibold">{name}</p>
				<p className="text-sm text-muted-foreground">
					{isThisDevice ? 'Cet appareil, ajouté' : 'Ajouté'} le {formatDate(device.createdAt)}
				</p>
			</div>
			<Button
				variant="ghost"
				className="text-muted-foreground max-sm:size-9 max-sm:px-0"
				aria-label={`Tester ${name}`}
				onClick={() =>
					router.visit(
						{ route: 'account.push_devices.test', routeParams: { id: device.id } },
						{ preserveScroll: true, preserveState: true },
					)
				}
			>
				<SendIcon />
				<span className="max-sm:hidden">Tester</span>
			</Button>
			<Button variant="ghost" size="icon" aria-label={`Retirer ${name}`} onClick={onRemove}>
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
	const router = useRouter();
	const hasDevice = pushDevices.length > 0;
	const isThisDeviceAdded = pushDevices.some((device) => device.endpoint === push.endpoint);

	function update(changes: Partial<Data.Notifications.NotificationSettings>) {
		router.visit(
			{ route: 'account.notifications.update' },
			{ preserveScroll: true, preserveState: true, data: changes },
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
			{ preserveScroll: true, preserveState: true },
		);
	}

	return (
		<SettingsCard>
			<div className="flex flex-col gap-6 p-4.5 sm:px-6 sm:py-5.5">
				<div className="grid grid-cols-[repeat(auto-fit,minmax(14.5rem,1fr))] gap-x-10 gap-y-5">
					<div>
						<h3 className="mb-1.5 flex items-center gap-2 text-base">
							<MailIcon aria-hidden className="size-4 text-muted-foreground" />
							Par e-mail
						</h3>
						<AccountNotificationsSwitch
							label="Péremptions du matin"
							channel="par e-mail"
							checked={notifications.expiryMail}
							onCheckedChange={(expiryMail) => update({ expiryMail })}
						/>
						<div className="flex min-h-12 items-center gap-3 border-t border-dashed text-[15px] font-medium">
							<span className="flex-1">Sécurité du compte</span>
							<span className="flex items-center gap-1 text-[13px] font-semibold text-muted-foreground">
								<LockIcon aria-hidden className="size-3.5" />
								Toujours
							</span>
						</div>
					</div>
					{vapidPublicKey && (
						<div>
							<h3 className="mb-1.5 flex items-center gap-2 text-base">
								<SmartphoneIcon aria-hidden className="size-4 text-muted-foreground" />
								Sur mes appareils
							</h3>
							<AccountNotificationsSwitch
								label="Péremptions du matin"
								channel="sur mes appareils"
								checked={hasDevice && notifications.expiryPush}
								disabled={!hasDevice}
								onCheckedChange={(expiryPush) => update({ expiryPush })}
							/>
							<AccountNotificationsSwitch
								label="Mes recettes lancées"
								channel="sur mes appareils"
								checked={hasDevice && notifications.cookingPush}
								disabled={!hasDevice}
								onCheckedChange={(cookingPush) => update({ cookingPush })}
							/>
							{isSharingKitchen && (
								<AccountNotificationsSwitch
									label="Recettes lancées par le foyer"
									channel="sur mes appareils"
									checked={hasDevice && notifications.householdCookingPush}
									disabled={!hasDevice}
									onCheckedChange={(householdCookingPush) => update({ householdCookingPush })}
								/>
							)}
							<AccountNotificationsSwitch
								label="Sécurité du compte"
								channel="sur mes appareils"
								checked={hasDevice && notifications.securityPush}
								disabled={!hasDevice}
								onCheckedChange={(securityPush) => update({ securityPush })}
							/>
						</div>
					)}
				</div>

				{vapidPublicKey && (
					<div className="flex flex-col gap-2.5">
						<h3 className="text-base">Appareils</h3>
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
								<p className="text-[15px] leading-snug font-semibold">Notifications bloquées dans ce navigateur</p>
								<p className="text-sm text-muted-foreground">
									Autorise-les dans les réglages du site, puis recharge la page.
								</p>
							</div>
						)}
						{push.support === 'install_app' && (
							<div className="rounded-lg bg-note-soon px-3.5 py-3">
								<p className="text-[15px] leading-snug font-semibold">Sur iPhone, installe d'abord l'app</p>
								<p className="text-sm text-muted-foreground">
									Partager, puis « Sur l'écran d'accueil ». Ouvre-la depuis son icône pour ajouter cet appareil.
								</p>
							</div>
						)}
						{push.support === 'available' && !isThisDeviceAdded && (
							<Button variant="outline" className="w-full" onClick={() => addThisDevice(vapidPublicKey)}>
								<BellPlusIcon data-icon="inline-start" />
								Ajouter cet appareil
							</Button>
						)}
					</div>
				)}
			</div>
		</SettingsCard>
	);
}
