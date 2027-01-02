import { usePoll } from '@inertiajs/react';
import { ChevronRightIcon, ExternalLinkIcon } from 'lucide-react';
import { useState } from 'react';
import { type Data } from '@generated/data';
import { AssistantConversation } from '~/components/assistant_chat';
import { ConnectorAddress } from '~/components/connector_address';
import { ConnectorSteps } from '~/components/connector_guide';
import { Stamp } from '~/components/stamp';
import { Button } from '~/components/ui/button';
import { WelcomeStep, WelcomeText } from '~/components/welcome_step';
import { CHATGPT_PLUGINS_URL, claudeConnectorUrl } from '~/lib/assistants';
import { usesTouch } from '~/lib/touch';
import { trackEvent } from '~/lib/track_event';
import { useTranslate } from '~/lib/translate';

const ASSISTANTS = ['claude', 'chatgpt', 'other'] as const;

type Assistant = (typeof ASSISTANTS)[number];

const NAMES = { claude: 'Claude', chatgpt: 'ChatGPT', other: null } satisfies Record<Assistant, string | null>;

const STEPS = {
	claude: ['welcome.assistant.claude.open', 'welcome.assistant.claude.connect', 'welcome.assistant.allow'],
	chatgpt: [
		'welcome.assistant.chatgpt.open',
		'welcome.assistant.chatgpt.paste',
		'welcome.assistant.chatgpt.create',
		'welcome.assistant.chatgpt.connect',
	],
	other: ['welcome.assistant.any.open', 'welcome.assistant.any.paste', 'welcome.assistant.allow'],
} satisfies Record<Assistant, string[]>;

const POLL_INTERVAL_MS = 3000;

const WINDOW_WIDTH = 820;
const WINDOW_MARGIN = 40;

/**
 * Beside this page on a computer, so the steps to follow stay in sight.
 */
function openAssistant(url: string) {
	const { availWidth, availHeight } = window.screen;
	const width = Math.min(WINDOW_WIDTH, availWidth / 2);
	const placement = `popup,width=${width},height=${availHeight - WINDOW_MARGIN * 2},left=${availWidth - width - WINDOW_MARGIN},top=${WINDOW_MARGIN}`;

	window.open(url, '_blank', usesTouch() ? 'noreferrer' : `noreferrer,${placement}`);
}

/**
 * The button that had the focus is gone.
 */
function focusGuide(guide: HTMLDivElement | null) {
	guide?.focus({ preventScroll: true });
}

function AssistantGuide({
	assistant,
	mcpUrl,
	onReopen,
	onChange,
}: {
	assistant: Assistant;
	mcpUrl: string;
	onReopen?: () => void;
	onChange: () => void;
}) {
	const t = useTranslate();
	usePoll(POLL_INTERVAL_MS, { only: ['oauthConnections'] });

	return (
		<>
			<div ref={focusGuide} tabIndex={-1} className="rounded-xl border bg-card p-4 text-base outline-none">
				<ConnectorSteps>
					{STEPS[assistant].map((step) => (
						<li key={step}>
							<WelcomeText id={step} />
						</li>
					))}
				</ConnectorSteps>
				<output className="mt-4 flex items-center gap-2.5 border-t border-dashed pt-3.5 font-semibold text-sage-foreground">
					<span aria-hidden className="size-2.5 rounded-full bg-sage motion-safe:animate-pulse" />
					{t('welcome.assistant.waiting')}
				</output>
			</div>
			{assistant !== 'claude' && <ConnectorAddress mcpUrl={mcpUrl} assistant={assistant} />}
			<div className="flex flex-wrap gap-x-5">
				{onReopen && (
					<Button variant="link" className="px-0" onClick={onReopen}>
						<ExternalLinkIcon data-icon="inline-start" />
						{t('welcome.assistant.reopen', { assistant: NAMES[assistant] })}
					</Button>
				)}
				<Button variant="link" className="px-0" onClick={onChange}>
					{t('welcome.assistant.change')}
				</Button>
			</div>
		</>
	);
}

interface WelcomeAssistantProps {
	connections: Data.Identity.OauthConnection[];
	mcpUrl: string;
}

export function WelcomeAssistant({ connections, mcpUrl }: WelcomeAssistantProps) {
	const t = useTranslate();
	const [assistant, setAssistant] = useState<Assistant | null>(null);
	const connection = connections.at(0);
	const urls = { claude: claudeConnectorUrl(mcpUrl), chatgpt: CHATGPT_PLUGINS_URL, other: null };
	const url = assistant && urls[assistant];

	function connect(choice: Assistant) {
		if (choice !== 'claude') {
			// The address stays on the page for a browser that refuses to copy it.
			void navigator.clipboard?.writeText(mcpUrl).catch(() => undefined);
		}

		if (urls[choice]) {
			openAssistant(urls[choice]);
		}

		trackEvent('connector-open', { assistant: choice });
		setAssistant(choice);
	}

	return (
		<WelcomeStep
			title={t('welcome.assistant.title')}
			lead="welcome.assistant.lead"
			tips={
				assistant && !connection
					? []
					: ['welcome.assistant.tip_cook', 'welcome.assistant.tip_photo', 'welcome.assistant.tip_list']
			}
			scene={
				<div inert className="max-h-120 overflow-hidden mask-b-from-80% max-md:hidden">
					<AssistantConversation
						assistant={connection?.clientName ?? (assistant && NAMES[assistant]) ?? t('welcome.assistant.yours')}
					/>
				</div>
			}
		>
			<div className="flex max-w-120 flex-col gap-3">
				{connection && (
					<output className="flex min-h-16 items-center justify-between gap-3 rounded-xl border bg-card px-4 text-base font-semibold">
						{connection.clientName ?? t('welcome.assistant.yours')}
						<Stamp tone="ok">{t('welcome.assistant.connected')}</Stamp>
					</output>
				)}
				{!connection && assistant && (
					<AssistantGuide
						assistant={assistant}
						mcpUrl={mcpUrl}
						onReopen={url ? () => openAssistant(url) : undefined}
						onChange={() => setAssistant(null)}
					/>
				)}
				{!connection && !assistant && (
					<ul className="divide-y rounded-xl border bg-card">
						{ASSISTANTS.map((choice) => {
							const isOnComputerOnly = choice === 'chatgpt' && usesTouch();

							return (
								<li key={choice}>
									<button
										type="button"
										disabled={isOnComputerOnly}
										onClick={() => connect(choice)}
										className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left outline-none not-disabled:hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default in-[li:first-child]:rounded-t-xl in-[li:last-child]:rounded-b-xl"
									>
										<span className="flex-1">
											<span className="block text-base font-semibold">
												{NAMES[choice] ?? t('welcome.assistant.other')}
											</span>
											<span className="block text-base leading-snug text-muted-foreground">
												{t(isOnComputerOnly ? 'welcome.assistant.on_computer' : `welcome.assistant.${choice}_why`)}
											</span>
										</span>
										{!isOnComputerOnly && (
											<ChevronRightIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
										)}
									</button>
								</li>
							);
						})}
					</ul>
				)}
			</div>
		</WelcomeStep>
	);
}
