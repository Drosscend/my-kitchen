import { usePage } from '@inertiajs/react';
import { ChevronDownIcon, ChevronUpIcon, MinusIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { formatAmount } from '#core/text';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { FormField, TextField } from '~/components/form_field';
import { Button } from '~/components/ui/button';
import { DialogFooter, DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { Input } from '~/components/ui/input';
import { parseIngredient } from '~/lib/recipe_document';
import { type RecipeIngredient } from '~/lib/recipe_types';
import { recipeUnits } from '~/lib/recipe_units';
import { useTranslate } from '~/lib/translate';

interface IngredientEditorProps {
	ingredients: RecipeIngredient[];
	baseServings: number;
	onServingsChange: (servings: number) => void;
	onAdd: (ingredient: RecipeIngredient) => void;
	onUpdate: (ref: string, changes: Partial<RecipeIngredient>) => void;
	onMove: (ref: string, offset: number) => void;
	onRemove: (ingredient: RecipeIngredient) => void;
}

function ServingsStepper({ value, onChange }: { value: number; onChange: (value: number) => void }) {
	const t = useTranslate();

	return (
		<div className="flex items-center gap-2">
			<span id="servings-label" className="text-sm text-muted-foreground">
				{t('recipe_editor.servings')}
			</span>
			<fieldset
				aria-labelledby="servings-label"
				className="flex min-w-0 items-center rounded-full border bg-background"
			>
				<Button
					variant="ghost"
					size="icon-sm"
					className="rounded-full"
					aria-label={t('recipe_editor.fewer_servings')}
					disabled={value <= 1}
					onClick={() => onChange(value - 1)}
				>
					<MinusIcon />
				</Button>
				<span className="w-6 text-center text-sm font-bold tabular-nums">{value}</span>
				<Button
					variant="ghost"
					size="icon-sm"
					className="rounded-full"
					aria-label={t('recipe_editor.more_servings')}
					disabled={value >= 100}
					onClick={() => onChange(value + 1)}
				>
					<PlusIcon />
				</Button>
			</fieldset>
		</div>
	);
}

function QuickAdd({ taken, onAdd }: { taken: string[]; onAdd: (ingredient: RecipeIngredient) => void }) {
	const t = useTranslate();
	const { locale } = usePage().props;
	const [text, setText] = useState('');
	const parsed = parseIngredient(text, taken, locale);

	function add() {
		if (parsed) {
			onAdd(parsed);
			setText('');
		}
	}

	return (
		<div className="flex gap-2">
			<Input
				aria-label={t('recipe_editor.add_ingredient')}
				placeholder={t('recipe_editor.ingredient_example')}
				enterKeyHint="done"
				value={text}
				onChange={(event) => setText(event.target.value)}
				onKeyDown={(event) => {
					if (event.key === 'Enter') {
						event.preventDefault();
						add();
					}
				}}
				className="flex-1 bg-background"
			/>
			<Button disabled={!parsed} onClick={add}>
				<PlusIcon data-icon="inline-start" />
				{t('common.add')}
			</Button>
		</div>
	);
}

interface IngredientDialogProps {
	ingredient: RecipeIngredient;
	first: boolean;
	last: boolean;
	onUpdate: (changes: Partial<RecipeIngredient>) => void;
	onMove: (offset: number) => void;
	onRemove: () => void;
	onClose: () => void;
}

function IngredientDialog({ ingredient, first, last, onUpdate, onMove, onRemove, onClose }: IngredientDialogProps) {
	const t = useTranslate();
	const { locale } = usePage().props;

	return (
		<DialogSheet open onOpenChange={(open) => !open && onClose()}>
			<DialogSheetContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle className="text-xl font-extrabold">{ingredient.name}</DialogTitle>
				</DialogHeader>
				<div className="grid grid-cols-2 gap-4">
					<TextField
						label={t('common.name')}
						className="col-span-2"
						defaultValue={ingredient.name}
						onChange={(event) => {
							const name = event.target.value.trim();

							if (name) {
								onUpdate({ name });
							}
						}}
					/>
					<TextField
						label={t('common.quantity')}
						type="number"
						min={0}
						step="any"
						inputMode="decimal"
						defaultValue={ingredient.amount?.toString() ?? ''}
						onChange={(event) => {
							const amount = event.target.value === '' ? null : Number(event.target.value);

							if (amount === null || (Number.isFinite(amount) && amount >= 0)) {
								onUpdate({ amount });
							}
						}}
					/>
					<FormField label={t('common.unit')}>
						<Input
							list="unit-suggestions"
							maxLength={50}
							defaultValue={ingredient.unit ?? ''}
							onChange={(event) => onUpdate({ unit: event.target.value.trim() || null })}
						/>
						<datalist id="unit-suggestions">
							{recipeUnits[locale].units.map(([unit]) => (
								<option key={unit}>{unit}</option>
							))}
						</datalist>
					</FormField>
					<Button variant="outline" disabled={first} onClick={() => onMove(-1)}>
						<ChevronUpIcon data-icon="inline-start" />
						{t('recipe_editor.move_up')}
					</Button>
					<Button variant="outline" disabled={last} onClick={() => onMove(1)}>
						<ChevronDownIcon data-icon="inline-start" />
						{t('recipe_editor.move_down')}
					</Button>
				</div>
				<DialogFooter className="sm:justify-between">
					<Button variant="destructive" onClick={onRemove}>
						<Trash2Icon data-icon="inline-start" />
						{t('recipe_editor.remove_ingredient')}
					</Button>
					<Button onClick={onClose}>OK</Button>
				</DialogFooter>
			</DialogSheetContent>
		</DialogSheet>
	);
}

export function IngredientEditor({
	ingredients,
	baseServings,
	onServingsChange,
	onAdd,
	onUpdate,
	onMove,
	onRemove,
}: IngredientEditorProps) {
	const t = useTranslate();
	const { locale } = usePage().props;
	const [editedRef, setEditing] = useState<string | null>(null);
	const editedIndex = ingredients.findIndex((ingredient) => ingredient.ref === editedRef);
	const edited = editedIndex === -1 ? null : ingredients[editedIndex];

	return (
		<section className="mb-2.5 rounded-xl bg-card px-5 pt-5 pb-5 paper-stack">
			<div className="mb-3 flex items-center justify-between gap-4">
				<h2 className="text-xl">{t('common.ingredients')}</h2>
				<ServingsStepper value={baseServings} onChange={onServingsChange} />
			</div>
			{ingredients.length > 0 && (
				<ul className="mb-3 divide-y divide-ruling">
					{ingredients.map((ingredient) => (
						<li key={ingredient.ref}>
							<button
								type="button"
								onClick={() => setEditing(ingredient.ref)}
								className="-mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-baseline justify-between gap-4 rounded-md px-2 py-2.5 text-left hover:bg-muted"
							>
								<span>{ingredient.name}</span>
								{ingredient.amount !== null && (
									<span className="shrink-0 text-muted-foreground tabular-nums">
										{formatAmount(ingredient.amount, locale)} {ingredient.unit}
									</span>
								)}
							</button>
						</li>
					))}
				</ul>
			)}
			<QuickAdd taken={ingredients.map((ingredient) => ingredient.ref)} onAdd={onAdd} />
			{edited && (
				<IngredientDialog
					key={edited.ref}
					ingredient={edited}
					first={editedIndex === 0}
					last={editedIndex === ingredients.length - 1}
					onUpdate={(changes) => onUpdate(edited.ref, changes)}
					onMove={(offset) => onMove(edited.ref, offset)}
					onRemove={() => {
						setEditing(null);
						onRemove(edited);
					}}
					onClose={() => setEditing(null)}
				/>
			)}
		</section>
	);
}
