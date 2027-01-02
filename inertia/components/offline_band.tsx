import { CloudOffIcon } from 'lucide-react';
import { useOfflineStatus } from '~/lib/offline_status';
import { useTranslate } from '~/lib/translate';

/**
 * `--band-height` tells its height to what sticks to the top of the page below it.
 */
export function OfflineBand() {
	const t = useTranslate();
	const heldCount = useOfflineStatus();

	return (
		<output className="sticky top-0 z-40 block">
			{heldCount !== null && (
				<p
					data-offline-band
					className="flex h-(--band-height) items-center justify-center gap-1.5 bg-foreground px-4 pt-[env(safe-area-inset-top)] text-sm font-semibold text-card tabular-nums motion-safe:animate-appear"
				>
					<CloudOffIcon aria-hidden className="size-3.5 shrink-0" strokeWidth={2.25} />
					{t('layout.offline', { count: heldCount })}
				</p>
			)}
		</output>
	);
}
