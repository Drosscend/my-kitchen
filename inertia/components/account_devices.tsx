import { useRouter } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { BellRingIcon, ChevronRightIcon, LogOutIcon, QrCodeIcon, SendIcon } from 'lucide-react';
import { daysUntil } from '#core/dates';
import { type Data } from '@generated/data';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { ConnectPhoneDialog } from '~/components/connect_phone_dialog';
import { DeviceDrawing } from '~/components/device_drawing';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { SettingsCard } from '~/components/settings';
import { SignOutButton } from '~/components/sign_out_button';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { Switch } from '~/components/ui/switch';
import { useDateFormat } from '~/lib/dates';
import { useTranslate } from '~/lib/translate';
import { useDeviceName } from '~/lib/use_device_name';
import { dropSubscription, usePushSubscription } from '~/lib/use_push_subscription';

type Device = Data.Notifications.Device;

function AccountDevicesUse({ device }: { device: Device }) {
	const t = useTranslate();
	const date = useDateFormat();
	const { today } = usePage().props;

	if (device.isCurrent) {
		return (
			<span className="rounded-full bg-sage/30 px-2.5 py-0.5 font-semibold text-sage-foreground">
				{t('account.devices.this_device')}
			</span>
		);
	}

	const daysSince = daysUntil(today, device.lastUsedOn);

	if (daysSince === 0) {
		return t('account.devices.used_today');
	}

	return daysSince === 1
		? t('account.devices.used_yesterday')
		: t('account.devices.used_on', { day: date.day(device.lastUsedOn) });
}

interface AccountDevicesRowProps {
	device: Device;
	push: ReturnType<typeof usePushSubscription>;
	/**
	 * Null while the server cannot notify a device.
	 */
	vapidPublicKey: string | null;
}

function AccountDevicesNotifications({ device, push, vapidPublicKey }: AccountDevicesRowProps) {
	const t = useTranslate();
	const router = useRouter();

	async function stop() {
		if (device.isCurrent) {
			await dropSubscription();
		}

		router.visit(
			{ route: 'account.push_devices.destroy', routeParams: { id: device.id } },
			{ preserveScroll: true, preserveState: true },
		);
	}

	const canTurnOn = device.isCurrent && push.support === 'available' && vapidPublicKey;

	if (!device.isNotified && !canTurnOn) {
		return null;
	}

	return (
		<div className="flex min-h-17 items-center gap-3 border-y">
			<span className="flex-1 text-base font-semibold">{t('account.notifications.title')}</span>
			{device.isNotified && (
				<Button
					variant="ghost"
					className="text-muted-foreground"
					onClick={() =>
						router.visit(
							{ route: 'account.push_devices.test', routeParams: { id: device.id } },
							{ preserveScroll: true, preserveState: true },
						)
					}
				>
					<SendIcon />
					{t('account.notifications.test')}
				</Button>
			)}
			{canTurnOn ? (
				<Switch
					aria-label={t('account.notifications.title')}
					checked={device.isNotified}
					onCheckedChange={(isOn) => (isOn ? void push.notifyThisDevice(vapidPublicKey) : void stop())}
				/>
			) : (
				<Button variant="outline" onClick={stop}>
					{t('account.devices.stop_notifications')}
				</Button>
			)}
		</div>
	);
}

function AccountDevicesRow({ device, ...notifications }: AccountDevicesRowProps) {
	const t = useTranslate();
	const router = useRouter();
	const deviceName = useDeviceName();
	const name = deviceName(device);

	return (
		<DialogSheet>
			<DialogTrigger
				data-current={device.isCurrent}
				className="flex min-h-17 w-full items-center gap-3 px-4.5 py-3 text-left first:rounded-t-[inherit] last:rounded-b-[inherit] hover:bg-muted data-[current=true]:bg-note-ok sm:px-6"
			>
				<DeviceDrawing kind={device.kind} className="size-11" />
				<span className="min-w-0 flex-1">
					<span className="block text-base leading-snug font-semibold">{name}</span>
					<span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
						<AccountDevicesUse device={device} />
						{device.isNotified && (
							<span className="flex items-center gap-1 font-semibold">
								<BellRingIcon aria-hidden className="size-3.5" />
								{t('account.notifications.title')}
							</span>
						)}
					</span>
				</span>
				<ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
			</DialogTrigger>
			<DialogSheetContent>
				<DialogHeader className="flex-row items-center gap-4 pr-9 text-left">
					<DeviceDrawing kind={device.kind} className="size-16" />
					<div className="min-w-0">
						<DialogTitle className="text-xl leading-tight font-extrabold">{name}</DialogTitle>
						<div className="mt-1.5 text-sm text-muted-foreground">
							<AccountDevicesUse device={device} />
						</div>
					</div>
				</DialogHeader>
				<AccountDevicesNotifications device={device} {...notifications} />
				{device.isCurrent ? (
					<SignOutButton size="lg" className="w-full" />
				) : (
					<Button
						variant="destructive"
						size="lg"
						className="w-full"
						onClick={() =>
							router.delete(
								{ route: 'account.devices.destroy', routeParams: { id: device.id } },
								{ preserveScroll: true, preserveState: true },
							)
						}
					>
						<LogOutIcon data-icon="inline-start" />
						{t('account.devices.sign_out')}
					</Button>
				)}
			</DialogSheetContent>
		</DialogSheet>
	);
}

export function AccountDevices({ devices, vapidPublicKey }: { devices: Device[]; vapidPublicKey: string | null }) {
	const push = usePushSubscription();
	const t = useTranslate();
	const router = useRouter();
	const otherCount = devices.filter((device) => !device.isCurrent).length;
	const isOnPhone = devices.some((device) => device.isCurrent && device.kind === 'phone');

	return (
		<SettingsCard>
			{devices.map((device) => (
				<AccountDevicesRow key={device.id} device={device} push={push} vapidPublicKey={vapidPublicKey} />
			))}
			{(!isOnPhone || otherCount > 1) && (
				<div className="flex flex-wrap gap-3 px-4.5 py-3 *:grow *:basis-56 sm:px-6">
					{!isOnPhone && (
						<ConnectPhoneDialog
							trigger={
								<Button>
									<QrCodeIcon data-icon="inline-start" />
									{t('phone.connect')}
								</Button>
							}
						/>
					)}
					{otherCount > 1 && (
						<ConfirmDeleteDialog
							title={t('account.devices.sign_out_others_title', { count: otherCount })}
							description={t('account.devices.sign_out_others_description')}
							confirmLabel={t('account.devices.sign_out')}
							onConfirm={() =>
								router.delete(
									{ route: 'account.devices.destroy_others' },
									{ preserveScroll: true, preserveState: true },
								)
							}
							trigger={
								<Button variant="outline">
									<LogOutIcon data-icon="inline-start" />
									{t('account.devices.sign_out_others')}
								</Button>
							}
						/>
					)}
				</div>
			)}
		</SettingsCard>
	);
}
