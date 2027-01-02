import { CopyButton } from '~/components/copy_button';
import { trackEvent } from '~/lib/track_event';
import { useTranslate } from '~/lib/translate';

export function ConnectorAddress({ mcpUrl, assistant }: { mcpUrl: string; assistant: string }) {
	const t = useTranslate();

	return (
		<div className="flex flex-col gap-2">
			<p className="text-sm font-medium">{t('connector.address')}</p>
			<div className="flex items-center gap-2">
				<code className="min-w-0 flex-1 truncate rounded-md bg-card px-3 py-2.5 font-mono text-sm shadow-[inset_0_0_0_1px_var(--color-input)]">
					{mcpUrl}
				</code>
				<CopyButton
					text={() => mcpUrl}
					onCopy={() => trackEvent('connector-copy', { assistant })}
					label={t('connector.copy_address')}
				>
					{t('connector.copy')}
				</CopyButton>
			</div>
		</div>
	);
}
