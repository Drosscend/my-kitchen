import { Link } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import {
	CalendarClockIcon,
	ChefHatIcon,
	type LucideIcon,
	MegaphoneIcon,
	ShieldCheckIcon,
	UserRoundMinusIcon,
	UserRoundPlusIcon,
	WrenchIcon,
} from 'lucide-react';
import { type Data } from '@generated/data';
import { Stamp } from '~/components/stamp';
import { useDateFormat } from '~/lib/dates';
import { ageOf } from '~/lib/notification_age';
import { type Swatch } from '~/lib/swatch';
import { useTranslate } from '~/lib/translate';

type Notification = Data.Notifications.Notification;

const SECURITY_MARK = { icon: ShieldCheckIcon, swatch: 'neutral' } as const;

const MARKS: Record<Notification['type'], { icon: LucideIcon; swatch: Swatch }> = {
	expiry_digest: { icon: CalendarClockIcon, swatch: 'mustard' },
	household_cooking: { icon: ChefHatIcon, swatch: 'tomato' },
	member_joined: { icon: UserRoundPlusIcon, swatch: 'sage' },
	member_left: { icon: UserRoundMinusIcon, swatch: 'sage' },
	membership_ended: { icon: UserRoundMinusIcon, swatch: 'sage' },
	news: { icon: MegaphoneIcon, swatch: 'cornflower' },
	information: { icon: WrenchIcon, swatch: 'neutral' },
	password_changed: SECURITY_MARK,
	email_changed: SECURITY_MARK,
	google_linked: SECURITY_MARK,
	google_unlinked: SECURITY_MARK,
	application_connected: SECURITY_MARK,
	phone_signed_in: SECURITY_MARK,
};

interface NotificationListProps {
	notifications: Notification[];
	onFollow: () => void;
	onRead: (id: string) => void;
}

function NotificationLine({
	notification,
	onFollow,
	onRead,
}: Omit<NotificationListProps, 'notifications'> & { notification: Notification }) {
	const t = useTranslate();
	const date = useDateFormat();
	const { today } = usePage().props;
	const { icon: Icon, swatch } = MARKS[notification.type];
	const age = ageOf(notification.createdAt, today);

	return (
		<li className="border-t border-dashed first:border-t-0">
			<Link
				href={notification.url}
				onClick={(event) => {
					if (notification.announcement) {
						event.preventDefault();
						onRead(notification.id);
					} else {
						onFollow();
					}
				}}
				data-unread={notification.isUnread ? '' : undefined}
				className="flex gap-3 px-4 py-3.5 outline-none hover:bg-muted focus-visible:bg-muted data-unread:bg-note-low/60 data-unread:hover:bg-note-low"
			>
				<span
					aria-hidden
					data-swatch={swatch}
					className="grid size-10 shrink-0 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--swatch)_32%,var(--color-card))]"
				>
					<Icon className="size-5" />
				</span>
				<span className="flex min-w-0 flex-1 flex-col gap-0.5">
					<span className="flex items-start gap-2">
						<span
							data-unread={notification.isUnread ? '' : undefined}
							className="min-w-0 flex-1 text-base leading-snug font-medium wrap-anywhere data-unread:font-bold"
						>
							{notification.title}
						</span>
						<time dateTime={notification.createdAt} className="mt-0.5 shrink-0 text-xs text-muted-foreground">
							{age === 'today' && date.time(notification.createdAt)}
							{age === 'this_week' && date.dayName(notification.createdAt)}
							{age === 'earlier' && date.dayOfYear(notification.createdAt)}
						</time>
						{notification.isUnread && (
							<span className="mt-1.5 size-2 shrink-0 rounded-full bg-tomato">
								<span className="sr-only">{t('notifications.unread')}</span>
							</span>
						)}
					</span>
					<span className="text-sm wrap-anywhere text-muted-foreground">{notification.body}</span>
					{notification.stamps.length > 0 && (
						<span className="mt-1.5 flex flex-wrap gap-1.5">
							{notification.stamps.map(({ tone, text }) => (
								<Stamp key={tone} tone={tone}>
									{text}
								</Stamp>
							))}
						</span>
					)}
				</span>
			</Link>
		</li>
	);
}

export function NotificationList({ notifications, onFollow, onRead }: NotificationListProps) {
	const t = useTranslate();
	const { today } = usePage().props;

	if (notifications.length === 0) {
		return <p className="px-4 pt-6 pb-10 text-center text-base text-muted-foreground">{t('notifications.empty')}</p>;
	}

	const groups = Map.groupBy(notifications, ({ createdAt }) => ageOf(createdAt, today));

	return [...groups].map(([age, group]) => (
		<section key={age} aria-labelledby={`notifications-${age}`}>
			<h3
				id={`notifications-${age}`}
				className="bg-muted px-4 py-1.5 text-sm font-bold tracking-normal text-muted-foreground font-stretch-100%"
			>
				{t(`notifications.${age}`)}
			</h3>
			<ul>
				{group.map((notification) => (
					<NotificationLine key={notification.id} notification={notification} onFollow={onFollow} onRead={onRead} />
				))}
			</ul>
		</section>
	));
}
