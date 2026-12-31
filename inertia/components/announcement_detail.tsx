import { Link } from '@adonisjs/inertia/react';
import { ChevronLeftIcon } from 'lucide-react';
import { type Data } from '@generated/data';
import { Button } from '~/components/ui/button';
import { useDateFormat } from '~/lib/dates';
import { useTranslate } from '~/lib/translate';

function focusOnMount(button: HTMLButtonElement | null) {
	button?.focus();
}

export function AnnouncementDetail({
	announcement: { type, title, announcement, createdAt },
	onBack,
	onFollow,
}: {
	announcement: Data.Notifications.Notification;
	onBack: () => void;
	onFollow: () => void;
}) {
	const t = useTranslate();
	const date = useDateFormat();

	return (
		<article className="flex flex-col items-start gap-3 px-4 pt-1 pb-5">
			<Button ref={focusOnMount} variant="link" className="gap-1 px-0" onClick={onBack}>
				<ChevronLeftIcon />
				{t('notifications.all')}
			</Button>
			<div>
				<p className="text-sm text-muted-foreground">
					{t(`notifications.published.${type}`, { day: date.longDay(createdAt) })}
				</p>
				<h3 className="mt-0.5 text-2xl leading-tight wrap-anywhere">{title}</h3>
			</div>
			<p className="text-base wrap-anywhere whitespace-pre-line">{announcement?.message}</p>
			{announcement?.action && (
				<Button size="lg" className="mt-2 w-full" render={<Link href={announcement.action.url} onClick={onFollow} />}>
					{announcement.action.label}
				</Button>
			)}
		</article>
	);
}
