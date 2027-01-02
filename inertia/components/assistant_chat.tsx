import { ArrowUpIcon, ChevronRightIcon, PlusIcon, SlidersHorizontalIcon } from 'lucide-react';
import { type ReactNode } from 'react';
import { RichText } from '~/components/rich_text';
import { useTranslate } from '~/lib/translate';

function ToolCall({ tool, request, response }: { tool: string; request: string; response: string }) {
	const t = useTranslate();

	return (
		<details className="group w-fit max-w-full rounded-lg border border-[#e5e2da] bg-white text-[13px] text-[#5e5a54] open:w-full">
			<summary className="flex cursor-pointer list-none items-center gap-2 px-2.5 py-1.5 [&::-webkit-details-marker]:hidden">
				<img src="/logo.svg" alt="" className="size-4 rounded-[4px]" />
				<span>
					Mon Garde-Manger <span className="text-[#6f6a62]">›</span>{' '}
					<span className="font-medium text-[#2b2925]">{tool}</span>
				</span>
				<ChevronRightIcon className="size-3.5 transition-transform group-open:rotate-90" />
			</summary>
			<div className="grid gap-2 border-t border-[#e5e2da] p-2.5">
				<p className="text-xs font-medium text-[#6f6a62]">{t('assistant_chat.request')}</p>
				<pre className="overflow-x-auto rounded-md bg-[#f5f4ef] p-2 font-mono text-xs">{request}</pre>
				<p className="text-xs font-medium text-[#6f6a62]">{t('assistant_chat.response')}</p>
				<pre className="overflow-x-auto rounded-md bg-[#f5f4ef] p-2 font-mono text-xs">{response}</pre>
			</div>
		</details>
	);
}

function UserMessage({ children }: { children: ReactNode }) {
	return (
		<p className="max-w-[85%] self-end rounded-xl bg-[#f0eee6] px-3.5 py-2.5 text-[15px] text-[#2b2925]">{children}</p>
	);
}

function ChatWindow({ assistant, children }: { assistant: string; children: ReactNode }) {
	const t = useTranslate();

	return (
		<div className="flex flex-col overflow-hidden rounded-2xl border border-[#e5e2da] bg-[#faf9f5] font-[system-ui,sans-serif] text-[#2b2925] shadow-[0_40px_60px_-40px_rgb(41_35_30/0.5)]">
			<div className="flex items-center justify-between border-b border-[#ebe8e0] px-4 py-3 text-sm">
				<span className="font-medium">{t('assistant_chat.title')}</span>
				<span className="text-[#6f6a62]">{assistant}</span>
			</div>

			{children}

			<div className="mx-3 mb-3 rounded-2xl border border-[#e0ddd4] bg-white p-3 shadow-[0_2px_6px_-4px_rgb(0_0_0/0.2)]">
				<p className="px-1 pb-3 text-[15px] text-[#6f6a62]">{t('assistant_chat.reply')}</p>
				<div className="flex items-center gap-2 text-[#5e5a54]">
					<span className="grid size-8 place-items-center rounded-lg border border-[#e0ddd4]">
						<PlusIcon className="size-4" />
					</span>
					<span className="grid size-8 place-items-center rounded-lg border border-[#e0ddd4]">
						<SlidersHorizontalIcon className="size-4" />
					</span>
					<span className="ml-auto grid size-8 place-items-center rounded-lg bg-[#c9c5bb] text-white">
						<ArrowUpIcon className="size-4" />
					</span>
				</div>
			</div>
		</div>
	);
}

function SuggestedRecipes() {
	return (
		<ul className="list-disc space-y-1 pl-5">
			<li>
				<RichText
					id="assistant_chat.first_recipe"
					values={{ strong: (chunks) => <strong className="font-semibold">{chunks}</strong> }}
				/>
			</li>
			<li>
				<RichText
					id="assistant_chat.second_recipe"
					values={{ strong: (chunks) => <strong className="font-semibold">{chunks}</strong> }}
				/>
			</li>
		</ul>
	);
}

export function AssistantChat() {
	const t = useTranslate();

	return (
		<ChatWindow assistant="Claude">
			<div className="flex flex-col gap-4 px-4 py-5 text-[15px] leading-relaxed sm:px-6">
				<UserMessage>{t('assistant_chat.question')}</UserMessage>

				<div className="flex flex-col gap-2">
					<ToolCall
						tool="list_ingredients"
						request="{}"
						response={`{ "ingredients": [
  { "name": "${t('assistant_chat.mushrooms')}", "quantity": 250,
    "unit": "g", "expiryStatus": "soon", "daysLeft": 0 },
  { "name": "${t('assistant_chat.aubergine')}", "quantity": 350,
    "unit": "g", "expiryStatus": "soon", "daysLeft": 2 },
  … ] }`}
					/>
					<ToolCall
						tool="list_recipes"
						request="{}"
						response={`{ "recipes": [
  { "title": "${t('assistant_chat.risotto')}", … },
  { "title": "${t('assistant_chat.ratatouille')}", … },
  … ] }`}
					/>
					<p>{t('assistant_chat.answer')}</p>
					<SuggestedRecipes />
				</div>

				<UserMessage>{t('assistant_chat.follow_up')}</UserMessage>

				<div className="flex flex-col gap-2">
					<ToolCall
						tool="consume_ingredients"
						request={`{ "items": [
  { "id": "q2mjv8f0yw4k7r1c9tzn3hxa", "quantity": 160 },
  { "id": "b7ts0kq3xe6p9w2lc4vm8dnr", "quantity": 125 },
  { "id": "h4zc1n8wq0ry5v3kt7m2lepu", "quantity": 30 } ] }`}
						response={`{ "ingredients": [
  { "name": "${t('assistant_chat.mushrooms')}", "quantity": 125, … },
  … ] }`}
					/>
					<p>{t('assistant_chat.done')}</p>
				</div>
			</div>
		</ChatWindow>
	);
}

/**
 * What somebody and their assistant say, without what the assistant calls in between.
 */
export function AssistantConversation({ assistant }: { assistant: string }) {
	const t = useTranslate();

	return (
		<ChatWindow assistant={assistant}>
			<div className="flex flex-col gap-4 px-4 py-5 text-[15px] leading-relaxed sm:px-6">
				<UserMessage>{t('assistant_chat.question')}</UserMessage>
				<div className="flex flex-col gap-2">
					<p>{t('assistant_chat.answer')}</p>
					<SuggestedRecipes />
				</div>
				<UserMessage>{t('assistant_chat.follow_up')}</UserMessage>
				<p>{t('assistant_chat.done')}</p>
			</div>
		</ChatWindow>
	);
}
