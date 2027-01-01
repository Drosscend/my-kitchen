import { Form, useRouter } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { BellRingIcon, ChevronRightIcon, LogOutIcon, SendIcon } from 'lucide-react';
import { daysUntil } from '#core/dates';
import { type Data } from '@generated/data';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { DeviceDrawing } from '~/components/device_drawing';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { SettingsCard } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { Switch } from '~/components/ui/switch';
import { useDateFormat } from '~/lib/dates';
import { useTranslate } from '~/lib/translate';
import { type usePushSubscription } from '~/lib/use_push_subscription';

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

interface AccountDevicesProps {
	devices: Device[];
	push: ReturnType<typeof usePushSubscription>;
	/**
	 * Null while the server cannot send notifications.
	 */
	onNotifyThisDevice: (() => void) | null;
}

function AccountDevicesNotifications({
	device,
	push,
	onNotifyThisDevice,
}: { device: Device } & Omit<AccountDevicesProps, 'devices'>) {
	const t = useTranslate();
	const router = useRouter();

	async function stop() {
		if (device.isCurrent) {
			await push.unsubscribe();
		}

		router.visit(
			{ route: 'account.push_devices.destroy', routeParams: { id: device.id } },
			{ preserveScroll: true, preserveState: true },
		);
	}

	const canTurnOn = device.isCurrent && push.support === 'available' && onNotifyThisDevice;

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
					onCheckedChange={(isOn) => (isOn ? onNotifyThisDevice() : void stop())}
				/>
			) : (
				<Button variant="outline" onClick={stop}>
					{t('account.devices.stop_notifications')}
				</Button>
			)}
		</div>
	);
}

function AccountDevicesRow({ device, ...notifications }: { device: Device } & Omit<AccountDevicesProps, 'devices'>) {
	const t = useTranslate();
	const router = useRouter();
	const browser = device.browser ?? t('account.unknown_browser');
	const name = device.system ? t('account.device', { browser, system: device.system }) : browser;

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
					<Form route="session.destroy">
						<Button type="submit" variant="outline" size="lg" className="w-full">
							<LogOutIcon data-icon="inline-start" />
							{t('common.sign_out')}
						</Button>
					</Form>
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

export function AccountDevices({ devices, ...notifications }: AccountDevicesProps) {
	const t = useTranslate();
	const router = useRouter();
	const otherCount = devices.filter((device) => !device.isCurrent).length;

	return (
		<SettingsCard>
			{devices.map((device) => (
				<AccountDevicesRow key={device.id} device={device} {...notifications} />
			))}
			{otherCount > 1 && (
				<div className="px-4.5 py-3 sm:px-6">
					<ConfirmDeleteDialog
						title={t('account.devices.sign_out_others_title', { count: otherCount })}
						description={t('account.devices.sign_out_others_description')}
						confirmLabel={t('account.devices.sign_out')}
						onConfirm={() =>
							router.delete({ route: 'account.devices.destroy_others' }, { preserveScroll: true, preserveState: true })
						}
						trigger={
							<Button variant="outline" className="w-full">
								<LogOutIcon data-icon="inline-start" />
								{t('account.devices.sign_out_others')}
							</Button>
						}
					/>
				</div>
			)}
		</SettingsCard>
	);
}
