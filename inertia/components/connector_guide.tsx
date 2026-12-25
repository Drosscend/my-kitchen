import { ExternalLinkIcon } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { CopyButton } from '~/components/copy_button';
import { RichText } from '~/components/rich_text';
import { Button } from '~/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { trackEvent } from '~/lib/track_event';
import { useTranslate } from '~/lib/translate';

function Label({ children }: { children: ReactNode }) {
	return (
		<span className="rounded-md bg-card px-1.5 py-0.5 font-semibold whitespace-nowrap shadow-[inset_0_0_0_1px_var(--color-border),0_1px_0_var(--color-border)]">
			{children}
		</span>
	);
}

function Steps({ children }: { children: ReactNode }) {
	return (
		<ol className="grid gap-4 [counter-reset:step] *:relative *:pl-11 *:leading-relaxed *:[counter-increment:step] *:before:absolute *:before:top-0 *:before:left-0 *:before:grid *:before:size-8 *:before:place-items-center *:before:rounded-full *:before:border-2 *:before:border-primary *:before:text-sm *:before:font-extrabold *:before:text-primary *:before:content-[counter(step)]">
			{children}
		</ol>
	);
}

export function ConnectorGuide({ mcpUrl, embedded }: { mcpUrl: string; embedded?: boolean }) {
	const t = useTranslate();
	const [assistant, setAssistant] = useState<'claude' | 'chatgpt'>('claude');

	const claudeLink = `https://claude.ai/customize/connectors?${new URLSearchParams({
		modal: 'add-custom-connector',
		connectorName: 'Mon Garde-Manger',
		connectorUrl: mcpUrl,
	})}`;

	return (
		<div
			data-embedded={embedded}
			className="grid grid-cols-1 gap-8 data-embedded:gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14 data-embedded:lg:grid-cols-1"
		>
			<div className="flex flex-col gap-5">
				<ToggleGroup
					variant="outline"
					aria-label={t('connector.assistant')}
					value={[assistant]}
					onValueChange={(pressed) => {
						if (pressed[0] === 'claude' || pressed[0] === 'chatgpt') {
							setAssistant(pressed[0]);
						}
					}}
				>
					<ToggleGroupItem
						value="claude"
						className="bg-card px-5 font-semibold aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
					>
						Claude
					</ToggleGroupItem>
					<ToggleGroupItem
						value="chatgpt"
						className="bg-card px-5 font-semibold aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
					>
						ChatGPT
					</ToggleGroupItem>
				</ToggleGroup>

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
							size="lg"
							className="bg-card"
						>
							{t('connector.copy')}
						</CopyButton>
					</div>
				</div>

				{assistant === 'claude' ? (
					<Button
						size="lg"
						className="h-12 w-fit px-5 text-base"
						render={<a href={claudeLink} target="_blank" rel="noreferrer" />}
						onClick={() => trackEvent('connector-open', { assistant })}
					>
						{t('connector.add_to_claude')} <ExternalLinkIcon data-icon="inline-end" />
					</Button>
				) : (
					<Button
						size="lg"
						className="h-12 w-fit px-5 text-base"
						render={<a href="https://chatgpt.com/plugins" target="_blank" rel="noreferrer" />}
						onClick={() => trackEvent('connector-open', { assistant })}
					>
						{t('connector.open_chatgpt')} <ExternalLinkIcon data-icon="inline-end" />
					</Button>
				)}
			</div>

			<div
				data-embedded={embedded}
				className="rounded-2xl bg-card p-6 paper-stack data-embedded:rounded-none data-embedded:border-t data-embedded:px-0 data-embedded:pt-6 data-embedded:pb-0 data-embedded:shadow-none sm:p-8"
			>
				{assistant === 'claude' ? (
					<>
						<Steps>
							<li>
								<RichText id="connector.claude.open" values={{ label: (chunks) => <Label>{chunks}</Label> }} />
							</li>
							<li>
								<RichText id="connector.claude.check" values={{ label: (chunks) => <Label>{chunks}</Label> }} />
							</li>
							<li>
								<RichText id="connector.claude.options" values={{ label: (chunks) => <Label>{chunks}</Label> }} />
							</li>
							<li>
								<RichText id="connector.claude.connect" values={{ label: (chunks) => <Label>{chunks}</Label> }} />
							</li>
							<li>
								<RichText id="connector.claude.use" values={{ icon: (chunks) => <Label>{chunks}</Label> }} />
							</li>
						</Steps>
						<p className="mt-6 border-t pt-4 text-sm text-muted-foreground">{t('connector.claude.free')}</p>
					</>
				) : (
					<>
						<Steps>
							<li>
								<RichText id="connector.chatgpt.open" values={{ label: (chunks) => <Label>{chunks}</Label> }} />
							</li>
							<li>
								<RichText id="connector.chatgpt.name" values={{ label: (chunks) => <Label>{chunks}</Label> }} />
							</li>
							<li>
								<RichText id="connector.chatgpt.auth" values={{ label: (chunks) => <Label>{chunks}</Label> }} />
							</li>
							<li>
								<RichText id="connector.chatgpt.connect" values={{ label: (chunks) => <Label>{chunks}</Label> }} />
							</li>
							<li>
								<RichText id="connector.chatgpt.use" values={{ label: (chunks) => <Label>{chunks}</Label> }} />
							</li>
						</Steps>
						<p className="mt-6 border-t pt-4 text-sm text-muted-foreground">{t('connector.chatgpt.free')}</p>
					</>
				)}
			</div>
		</div>
	);
}
