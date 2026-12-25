import { AtSignIcon, BoldIcon, ChevronDownIcon, InfoIcon, PlusIcon, TimerIcon } from 'lucide-react';
import { RichText } from '~/components/rich_text';
import { useTranslate } from '~/lib/translate';

export function EditorGuide({ open }: { open: boolean }) {
	const t = useTranslate();

	return (
		<details open={open} className="group mb-8 rounded-xl border border-mustard/60 bg-mustard/15 px-5 py-3 sm:mb-10">
			<summary className="flex cursor-pointer list-none items-center gap-2 font-semibold [&::-webkit-details-marker]:hidden">
				<InfoIcon aria-hidden className="size-4 text-primary" />
				{t('recipe_editor.guide.title')}
				<ChevronDownIcon
					aria-hidden
					className="ml-auto size-4 text-muted-foreground transition-transform group-open:rotate-180"
				/>
			</summary>
			<ul className="mt-3 grid gap-x-8 gap-y-2.5 pb-1 text-sm leading-relaxed md:grid-cols-2">
				<li className="flex gap-2.5">
					<PlusIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
					<span>
						<RichText id="recipe_editor.guide.ingredients" />
					</span>
				</li>
				<li className="flex gap-2.5">
					<AtSignIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
					<span>
						<RichText id="recipe_editor.guide.mentions" />
					</span>
				</li>
				<li className="flex gap-2.5">
					<TimerIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
					<span>
						<RichText id="recipe_editor.guide.timer" />
					</span>
				</li>
				<li className="flex gap-2.5">
					<BoldIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
					<span>
						<RichText id="recipe_editor.guide.notes" />
					</span>
				</li>
			</ul>
		</details>
	);
}
