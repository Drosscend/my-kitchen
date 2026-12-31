import { usePage } from '@inertiajs/react';
import { mergeAttributes, Node, type JSONContent } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Mention from '@tiptap/extension-mention';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import { Placeholder, UndoRedo } from '@tiptap/extensions';
import {
	EditorContent,
	NodeViewWrapper,
	ReactNodeViewRenderer,
	ReactRenderer,
	useEditor,
	type Editor,
	type NodeViewProps,
} from '@tiptap/react';
import { type SuggestionKeyDownProps, type SuggestionProps } from '@tiptap/suggestion';
import {
	CheckIcon,
	ChevronDownIcon,
	ChevronUpIcon,
	HeadingIcon,
	PlusIcon,
	TimerIcon,
	Trash2Icon,
	XIcon,
} from 'lucide-react';
import { createContext, use, useImperativeHandle, useState, type Ref } from 'react';
import { Chip } from '~/components/chip';
import { Refusal } from '~/components/refusal';
import { Button } from '~/components/ui/button';
import { formatIngredient, withoutTimerMention } from '~/lib/recipe_format';
import { type RecipeIngredient, type RecipeStep } from '~/lib/recipe_types';
import { search } from '~/lib/search';
import { useTranslate } from '~/lib/translate';

/**
 * Read from here, a renamed ingredient shows up in every step at once.
 */
export const RecipeIngredientsContext = createContext<RecipeIngredient[]>([]);

function IngredientMention({ node }: NodeViewProps) {
	const { locale } = usePage().props;
	const ingredient = use(RecipeIngredientsContext).find((candidate) => candidate.ref === node.attrs.id);

	return (
		<NodeViewWrapper as="span" className="px-0.5 font-semibold highlight">
			{ingredient ? formatIngredient(ingredient, locale) : node.attrs.id}
		</NodeViewWrapper>
	);
}

interface MentionMenuHandle {
	onKeyDown: (props: SuggestionKeyDownProps) => boolean;
}

function MentionMenu({
	query,
	command,
	ref,
}: SuggestionProps<RecipeIngredient, { id: string }> & { ref?: Ref<MentionMenuHandle> }) {
	const t = useTranslate();
	const { locale } = usePage().props;
	const items = search(use(RecipeIngredientsContext), query, (ingredient) => [ingredient.name]);
	const [selected, setSelected] = useState(0);
	const activeIndex = Math.min(selected, items.length - 1);

	useImperativeHandle(ref, () => ({
		onKeyDown: ({ event }) => {
			if (items.length > 0 && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
				const offset = event.key === 'ArrowDown' ? 1 : -1;
				setSelected((activeIndex + offset + items.length) % items.length);

				return true;
			}

			if (event.key === 'Enter' && items[activeIndex]) {
				command({ id: items[activeIndex].ref });

				return true;
			}

			return false;
		},
	}));

	if (items.length === 0) {
		return null;
	}

	return (
		<ul
			role="listbox"
			aria-label={t('common.ingredients')}
			className="z-50 flex max-h-64 min-w-48 flex-col overflow-y-auto rounded-lg border bg-popover p-1 text-sm shadow-md"
		>
			{items.map((ingredient, index) => (
				<li key={ingredient.ref} role="option" aria-selected={index === activeIndex}>
					<button
						type="button"
						onMouseDown={(event) => event.preventDefault()}
						onClick={() => command({ id: ingredient.ref })}
						className="w-full cursor-pointer rounded-md px-2.5 py-1.5 text-left in-aria-selected:bg-accent"
					>
						{formatIngredient(ingredient, locale)}
					</button>
				</li>
			))}
		</ul>
	);
}

const StepTimer = Node.create<{ label: string }>({
	name: 'stepTimer',
	addOptions: () => ({ label: '' }),
	group: 'inline',
	inline: true,
	atom: true,
	parseHTML: () => [{ tag: 'span[data-step-timer]' }],
	renderHTML({ HTMLAttributes }) {
		return ['span', mergeAttributes(HTMLAttributes, { 'data-step-timer': '' }), this.options.label];
	},
	renderText: () => '{timer}',
});

const STEP_EXTENSIONS = [
	Document.extend({ content: 'paragraph' }),
	Paragraph,
	Text,
	UndoRedo,
	Mention.extend({
		addNodeView: () => ReactNodeViewRenderer(IngredientMention),
	}).configure({
		renderText: ({ node }) => `{${node.attrs.id}}`,
		suggestion: {
			char: '@',
			items: () => [],
			render: () => {
				let menu: ReactRenderer<MentionMenuHandle> | null = null;
				let unmount: (() => void) | null = null;

				return {
					onStart: (props) => {
						menu = new ReactRenderer(MentionMenu, { props, editor: props.editor });
						unmount = props.mount(menu.element);
					},
					onUpdate: (props) => menu?.updateProps(props),
					onKeyDown: (props) => menu?.ref?.onKeyDown(props) ?? false,
					onExit: () => {
						unmount?.();
						menu?.destroy();
					},
				};
			},
		},
	}),
];

/**
 * Steps are stored as text, where "{ref}" mentions an ingredient and "{timer}" places the timer of the step.
 */
function toDocument(content: string, ingredients: RecipeIngredient[]): JSONContent {
	const nodes = content
		.split(/\{([^}]+)\}/)
		.map((part, index): JSONContent => {
			if (index % 2 === 0) {
				return { type: 'text', text: part };
			}

			if (part === 'timer') {
				return { type: 'stepTimer' };
			}

			return ingredients.some((ingredient) => ingredient.ref === part)
				? { type: 'mention', attrs: { id: part } }
				: { type: 'text', text: `{${part}}` };
		})
		.filter((node) => node.type !== 'text' || node.text);

	return { type: 'doc', content: [{ type: 'paragraph', content: nodes }] };
}

function insertMention(editor: Editor, ref: string) {
	const { from } = editor.state.selection;
	const before = editor.state.doc.textBetween(Math.max(0, from - 1), from, ' ', ' ');

	editor
		.chain()
		.focus()
		.insertContent([
			...(before && !/\s/.test(before) ? [{ type: 'text', text: ' ' }] : []),
			{ type: 'mention', attrs: { id: ref } },
			{ type: 'text', text: ' ' },
		])
		.run();
}

interface StepEditorProps {
	step: RecipeStep;
	index: number;
	count: number;
	autoFocus: boolean;
	refusal?: string;
	onChange: (changes: Partial<RecipeStep>) => void;
	onMove: (offset: number) => void;
	onRemove: () => void;
}

export function StepEditor({ step, index, count, autoFocus, refusal, onChange, onMove, onRemove }: StepEditorProps) {
	const t = useTranslate();
	const ingredients = use(RecipeIngredientsContext);
	const [focused, setFocused] = useState(autoFocus);

	const [extensions] = useState(() => [
		...STEP_EXTENSIONS,
		StepTimer.configure({ label: t('recipe_editor.step.timer_mention') }),
		Placeholder.configure({ placeholder: t('recipe_editor.step.placeholder') }),
	]);

	const editor = useEditor({
		extensions,
		content: toDocument(step.content, ingredients),
		autofocus: autoFocus ? 'end' : false,
		editorProps: { attributes: { 'aria-label': t('cooking.step', { number: index + 1 }) } },
		onUpdate: ({ editor: current }) => onChange({ content: current.getText() }),
	});

	function removeTimer() {
		const content = withoutTimerMention(step.content);
		editor.commands.setContent(toDocument(content, ingredients), { emitUpdate: false });
		onChange({ timerSeconds: null, content });
	}

	return (
		<li className="flex items-start gap-3 sm:gap-4">
			<span
				aria-hidden
				className="mt-1.5 flex size-10 shrink-0 -rotate-4 items-center justify-center rounded-[52%_46%_50%_48%/48%_52%_46%_50%] border-2 border-primary text-[19px] font-extrabold text-primary font-stretch-80% tabular-nums"
			>
				{index + 1}
			</span>
			<div className="min-w-0 flex-1">
				<div
					data-focused={focused}
					onFocus={() => setFocused(true)}
					onBlur={(event) => {
						if (!event.currentTarget.contains(event.relatedTarget)) {
							setFocused(false);
						}
					}}
					className="rounded-xl border bg-card shadow-xs transition-shadow data-[focused=true]:border-primary/60 data-[focused=true]:ring-3 data-[focused=true]:ring-primary/15"
				>
					{step.title !== null && (
						<input
							aria-label={t('recipe_editor.step.title_of', { number: index + 1 })}
							placeholder={t('recipe_editor.step.title')}
							maxLength={200}
							autoFocus={focused}
							value={step.title}
							onChange={(event) => onChange({ title: event.target.value })}
							className="w-full bg-transparent px-4 pt-3 font-semibold outline-none placeholder:text-muted-foreground"
						/>
					)}
					<EditorContent
						editor={editor}
						className="px-4 py-3 text-base leading-relaxed sm:text-lg sm:leading-relaxed [&_.tiptap]:outline-none [&_[data-step-timer]]:rounded-full [&_[data-step-timer]]:bg-muted [&_[data-step-timer]]:px-2 [&_[data-step-timer]]:text-sm [&_[data-step-timer]]:font-semibold"
					/>
					{step.timerSeconds !== null && (
						<div className="flex items-center gap-1.5 px-4 pb-3 text-sm font-semibold">
							<TimerIcon aria-hidden className="size-4 text-primary" />
							<input
								type="number"
								min={0}
								max={525_600}
								step="any"
								inputMode="decimal"
								aria-label={t('recipe_editor.step.timer_of', { number: index + 1 })}
								autoFocus={focused}
								defaultValue={Math.round((step.timerSeconds / 60) * 100) / 100}
								onFocus={(event) => event.target.select()}
								onChange={(event) => {
									const timerSeconds = Math.round(Number(event.target.value) * 60);

									if (timerSeconds > 0) {
										onChange({ timerSeconds });
									}
								}}
								className="w-14 rounded-md bg-muted px-2 py-0.5 text-center tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
							/>
							{t('recipe_editor.step.minutes')}
							<Button
								variant="ghost"
								size="icon-xs"
								aria-label={t('recipe_editor.step.remove_timer')}
								onClick={removeTimer}
							>
								<XIcon />
							</Button>
						</div>
					)}
					{focused && editor && (
						<div className="flex flex-col gap-2 border-t bg-muted/50 px-3 py-2.5">
							{ingredients.length > 0 && (
								<ul
									aria-label={t('recipe_editor.step.mention')}
									className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-0.5 sm:mx-0 sm:flex-wrap sm:px-0"
								>
									{ingredients.map((ingredient) => {
										const isUsed = step.content.includes(`{${ingredient.ref}}`);

										return (
											<li key={ingredient.ref} className="shrink-0">
												<Chip
													pressed={isUsed}
													onMouseDown={(event) => event.preventDefault()}
													onPressedChange={() => insertMention(editor, ingredient.ref)}
												>
													{isUsed ? <CheckIcon data-icon="inline-start" /> : <PlusIcon data-icon="inline-start" />}
													{ingredient.name}
												</Chip>
											</li>
										);
									})}
								</ul>
							)}
							<div className="flex items-center gap-1">
								<Button
									variant="ghost"
									size="sm"
									aria-pressed={step.timerSeconds !== null}
									onClick={() => (step.timerSeconds === null ? onChange({ timerSeconds: 600 }) : removeTimer())}
								>
									<TimerIcon data-icon="inline-start" />
									{t('recipe_editor.step.timer')}
								</Button>
								<Button
									variant="ghost"
									size="sm"
									aria-pressed={step.title !== null}
									onClick={() => onChange({ title: step.title === null ? '' : null })}
								>
									<HeadingIcon data-icon="inline-start" />
									{t('recipe_editor.step.title')}
								</Button>
								<span className="flex-1" />
								<Button
									variant="ghost"
									size="icon-sm"
									aria-label={t('recipe_editor.step.move_up')}
									disabled={index === 0}
									onClick={() => onMove(-1)}
								>
									<ChevronUpIcon />
								</Button>
								<Button
									variant="ghost"
									size="icon-sm"
									aria-label={t('recipe_editor.step.move_down')}
									disabled={index === count - 1}
									onClick={() => onMove(1)}
								>
									<ChevronDownIcon />
								</Button>
								<Button variant="ghost" size="icon-sm" aria-label={t('recipe_editor.step.delete')} onClick={onRemove}>
									<Trash2Icon className="text-muted-foreground" />
								</Button>
							</div>
						</div>
					)}
				</div>
				<Refusal message={refusal} />
			</div>
		</li>
	);
}
