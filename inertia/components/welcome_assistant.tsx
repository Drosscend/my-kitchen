import { usePoll } from '@inertiajs/react';
import { PlugIcon } from 'lucide-react';
import { useState } from 'react';
import { type Data } from '@generated/data';
import { AssistantChat } from '~/components/assistant_chat';
import { Chip } from '~/components/chip';
import { ConnectorAddress } from '~/components/connector_address';
import { ConnectorSteps } from '~/components/connector_guide';
import { Button } from '~/components/ui/button';
import { ToggleGroup } from '~/components/ui/toggle-group';
import { WelcomeDone, WelcomeStep, WelcomeText } from '~/components/welcome_step';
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

function ConnectButton({
	assistant,
	mcpUrl,
	onConnect,
}: {
	assistant: Assistant;
	mcpUrl: string;
	onConnect: () => void;
}) {
	const t = useTranslate();

	function connect() {
		if (assistant !== 'claude') {
			// The address stays on the page for a browser that refuses to copy it.
			void navigator.clipboard?.writeText(mcpUrl).catch(() => undefined);
		}

		trackEvent('connector-open', { assistant });
		onConnect();
	}

	if (assistant === 'other') {
		return (
			<Button variant="outline" size="lg" onClick={connect}>
				<PlugIcon data-icon="inline-start" />
				{t('welcome.assistant.connect_other')}
			</Button>
		);
	}

	const url = assistant === 'claude' ? claudeConnectorUrl(mcpUrl) : CHATGPT_PLUGINS_URL;

	return (
		<Button variant="outline" size="lg" render={<a href={url} target="_blank" rel="noreferrer" />} onClick={connect}>
			<PlugIcon data-icon="inline-start" />
			{t('welcome.assistant.connect', { assistant: NAMES[assistant] })}
		</Button>
	);
}

/**
 * The button that had the focus is gone.
 */
function focusGuide(guide: HTMLDivElement | null) {
	guide?.focus({ preventScroll: true });
}

/**
 * Mounted while the approval is awaited in another tab.
 */
function WaitingGuide({ assistant, mcpUrl, onChange }: { assistant: Assistant; mcpUrl: string; onChange: () => void }) {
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
			</div>
			{assistant !== 'claude' && <ConnectorAddress mcpUrl={mcpUrl} assistant={assistant} />}
			<div className="flex flex-wrap items-center justify-between gap-x-4">
				<output className="text-base text-muted-foreground">{t('welcome.assistant.waiting')}</output>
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
	const [assistant, setAssistant] = useState<Assistant>('claude');
	const [isWaiting, setWaiting] = useState(false);
	const connection = connections.at(0);
	const isOnComputerOnly = assistant === 'chatgpt' && usesTouch();

	return (
		<WelcomeStep
			title={t('welcome.assistant.title')}
			lead="welcome.assistant.lead"
			tips={
				isWaiting && !connection
					? []
					: ['welcome.assistant.tip_cook', 'welcome.assistant.tip_photo', 'welcome.assistant.tip_list']
			}
			scene={
				<div inert className="max-h-56 overflow-hidden mask-b-from-70% md:max-h-120">
					<AssistantChat assistant={connection?.clientName ?? NAMES[assistant] ?? t('welcome.assistant.choice')} />
				</div>
			}
		>
			<div className="flex max-w-120 flex-col gap-3">
				{connection && (
					<WelcomeDone>
						{connection.clientName
							? t('welcome.assistant.connected', { assistant: connection.clientName })
							: t('welcome.assistant.connected_other')}
					</WelcomeDone>
				)}
				{!connection && isWaiting && (
					<WaitingGuide assistant={assistant} mcpUrl={mcpUrl} onChange={() => setWaiting(false)} />
				)}
				{!connection && !isWaiting && (
					<>
						<ToggleGroup
							variant="outline"
							aria-label={t('welcome.assistant.choice')}
							value={[assistant]}
							onValueChange={([pressed]) => setAssistant(ASSISTANTS.find((name) => name === pressed) ?? assistant)}
						>
							{ASSISTANTS.map((name) => (
								<Chip key={name} value={name}>
									{NAMES[name] ?? t('welcome.assistant.other')}
								</Chip>
							))}
						</ToggleGroup>
						{!isOnComputerOnly && (
							<ConnectButton assistant={assistant} mcpUrl={mcpUrl} onConnect={() => setWaiting(true)} />
						)}
						<p className="text-base text-pretty text-muted-foreground">
							{t(isOnComputerOnly ? 'welcome.assistant.on_computer' : 'welcome.assistant.access')}
						</p>
					</>
				)}
			</div>
		</WelcomeStep>
	);
}
