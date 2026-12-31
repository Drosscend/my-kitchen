import { Link, useHttp } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@ui-sdk/react/popover';
import { BellIcon, SettingsIcon } from 'lucide-react';
import { useState } from 'react';
import { client } from '~/client';
import { NotificationList } from '~/components/notification_list';
import { ReceivedInvitations } from '~/components/received_invitations';
import { Button } from '~/components/ui/button';
import { useTranslate } from '~/lib/translate';

export function NotificationBell() {
	const t = useTranslate();
	const { receivedNotifications: notifications, invitations = [] } = usePage().props;
	const [isOpen, setIsOpen] = useState(false);
	const [readUntil, setReadUntil] = useState('');
	const reading = useHttp({ route: 'account.notifications.read' });

	if (!notifications) {
		return null;
	}

	const unreadCount = notifications.filter(({ isUnread, createdAt }) => isUnread && createdAt > readUntil).length;

	const pendingCount = unreadCount + invitations.length;

	function handleOpenChange(willBeOpen: boolean) {
		setIsOpen(willBeOpen);

		if (willBeOpen && notifications && unreadCount > 0) {
			const until = notifications[0].createdAt;
			setReadUntil(until);
			reading.transform(() => ({ until }));
			void reading.submit();
		}
	}

	return (
		<Popover presentation="auto" open={isOpen} onOpenChange={handleOpenChange}>
			<PopoverTrigger
				render={
					<Button
						variant="ghost"
						size="icon-lg"
						aria-label={t('notifications.bell', { count: pendingCount })}
						className="relative"
					/>
				}
			>
				<BellIcon className="size-5" />
				{pendingCount > 0 && (
					<span
						aria-hidden
						className="absolute -top-0.5 -right-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-destructive px-1 text-[0.6875rem] leading-none font-bold text-white tabular-nums"
					>
						{pendingCount}
					</span>
				)}
			</PopoverTrigger>
			<PopoverContent
				align="end"
				sideOffset={6}
				className="group/bell flex flex-col overflow-hidden rounded-xl bg-popover text-popover-foreground ring-1 ring-foreground/10 outline-none data-[presentation=popover]:max-h-[min(40rem,var(--available-height))] data-[presentation=popover]:w-100 data-[presentation=popover]:max-w-[calc(100vw-2rem)] data-[presentation=popover]:shadow-xl data-[presentation=sheet]:max-h-[min(90dvh,var(--available-height))] data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:pb-[env(safe-area-inset-bottom)]"
			>
				<div
					aria-hidden
					className="mx-auto mt-3 hidden h-1.5 w-12 shrink-0 rounded-full bg-muted group-data-[presentation=sheet]/bell:block"
				/>
				<div className="flex items-center justify-between gap-3 px-4 pt-3.5 pb-2.5">
					<PopoverTitle className="text-xl leading-tight font-extrabold tracking-tight font-stretch-80%">
						{t('notifications.title')}
					</PopoverTitle>
					<Button
						variant="ghost"
						size="icon"
						aria-label={t('notifications.settings')}
						className="text-muted-foreground"
						render={<Link href={`${client.urlFor('account.show')}#notifications`} onClick={() => setIsOpen(false)} />}
					>
						<SettingsIcon />
					</Button>
				</div>
				<div className="min-h-0 overflow-y-auto overscroll-contain">
					{invitations.length > 0 && <ReceivedInvitations invitations={invitations} onJoin={() => setIsOpen(false)} />}
					{(notifications.length > 0 || invitations.length === 0) && (
						<NotificationList notifications={notifications} onFollow={() => setIsOpen(false)} />
					)}
				</div>
			</PopoverContent>
		</Popover>
	);
}
