import { BellPlusIcon } from 'lucide-react';
import { Button } from '~/components/ui/button';
import { useTranslate } from '~/lib/translate';

export function NotificationOffer({ onAccept }: { onAccept: () => void }) {
	const t = useTranslate();

	return (
		<div className="mx-4 mt-1 mb-4 flex items-center gap-3 rounded-lg bg-note-low px-3.5 py-3">
			<BellPlusIcon aria-hidden className="size-5 shrink-0 text-primary" />
			<p className="flex-1 text-base leading-snug font-semibold">{t('notifications.offer.title')}</p>
			<Button onClick={onAccept}>{t('notifications.offer.action')}</Button>
		</div>
	);
}
