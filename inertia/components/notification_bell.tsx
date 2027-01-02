import { Link, useHttp } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@ui-sdk/react/popover';
import { BellIcon, SettingsIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { type Data } from '@generated/data';
import { AnnouncementDetail } from '~/components/announcement_detail';
import { NotificationList } from '~/components/notification_list';
import { NotificationOffer } from '~/components/notification_offer';
import { ReceivedInvitations } from '~/components/received_invitations';
import { Button } from '~/components/ui/button';
import { isInstalled } from '~/lib/install_prompt';
import { useTranslate } from '~/lib/translate';
import { usePushSubscription } from '~/lib/use_push_subscription';

/**
 * The address a pushed announcement opens. A push always loads its page anew.
 */
function announcementInAddress() {
	return /^#announcement-(\w+)$/.exec(window.location.hash)?.[1] ?? null;
}

/**
 * Or reloading the page would open the announcement again.
 */
function forgetAnnouncementInAddress() {
	if (announcementInAddress()) {
		const { pathname, search } = window.location;
		window.history.replaceState(window.history.state, '', `${pathname}${search}`);
	}
}

export function NotificationBell({ notifications }: { notifications: Data.Notifications.Notification[] }) {
	const t = useTranslate();
	const { invitations = [], vapidPublicKey } = usePage().props;
	const push = usePushSubscription();
	const isOffered = vapidPublicKey !== null && push.isUndecided && isInstalled();
	const [announcementId, setAnnouncementId] = useState(announcementInAddress);
	const [isOpen, setIsOpen] = useState(announcementId !== null);
	const [readUntil, setReadUntil] = useState('');
	const panel = useRef<HTMLDivElement>(null);
	const reading = useHttp({ route: 'account.notifications.read' });

	const unreadCount = notifications.filter(({ isUnread, createdAt }) => isUnread && createdAt > readUntil).length;

	const pendingCount = unreadCount + invitations.length + Number(isOffered);

	function handleOpenChange(willBeOpen: boolean) {
		setIsOpen(willBeOpen);
		setAnnouncementId(null);
		forgetAnnouncementInAddress();

		if (unreadCount > 0) {
			const until = notifications[0].createdAt;
			setReadUntil(until);
			reading.transform(() => ({ until }));
			// Without an answer, they stay unread until the next opening.
			void reading.submit().catch(() => undefined);
		}
	}

	function showList() {
		setAnnouncementId(null);
		// The button that had the focus is about to go.
		panel.current?.focus();
	}

	const announcement = notifications.find(({ id }) => id === announcementId);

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
				ref={panel}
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
						render={<Link route="account.notifications.show" onClick={() => handleOpenChange(false)} />}
					>
						<SettingsIcon />
					</Button>
				</div>
				<div className="min-h-0 overflow-y-auto overscroll-contain">
					{announcement ? (
						<AnnouncementDetail
							announcement={announcement}
							onBack={showList}
							onFollow={() => handleOpenChange(false)}
						/>
					) : (
						<>
							{isOffered && <NotificationOffer onAccept={() => push.notifyThisDevice(vapidPublicKey)} />}
							{invitations.length > 0 && (
								<ReceivedInvitations invitations={invitations} onJoin={() => handleOpenChange(false)} />
							)}
							{(notifications.length > 0 || invitations.length === 0) && (
								<NotificationList
									notifications={notifications}
									onFollow={() => handleOpenChange(false)}
									onRead={setAnnouncementId}
								/>
							)}
						</>
					)}
				</div>
			</PopoverContent>
		</Popover>
	);
}
