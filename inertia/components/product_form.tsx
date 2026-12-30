import { Form } from '@adonisjs/inertia/react';
import { useState } from 'react';
import { CatalogSelect } from '~/components/catalog_select';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { EditActions, type EditFormProps } from '~/components/edit_actions';
import { FormField, TextField } from '~/components/form_field';
import { categoryIcon, stateIcon } from '~/components/option_icons';
import { Button } from '~/components/ui/button';
import { Field, FieldTitle } from '~/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { type Catalog } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useIngredientActions, VISIT_OPTIONS } from '~/lib/use_ingredient_actions';

interface ProductDraft {
	name: string;
	category: string;
	state: string;
	unit: string;
	lowStockThreshold: string;
}

export function ProductForm({
	ingredient,
	catalog,
	formId,
	onDirtyChange,
	onCancel,
	onSaved,
}: EditFormProps & { catalog: Catalog }) {
	const household = useHousehold();
	const { destroy } = useIngredientActions(ingredient);
	const options = useCatalogOptions(catalog);
	const t = useTranslate();

	const [initial] = useState<ProductDraft>({
		name: ingredient.name,
		category: ingredient.category,
		state: ingredient.state,
		unit: ingredient.unit,
		lowStockThreshold: String(ingredient.lowStockThreshold),
	});

	const [draft, setDraft] = useState(initial);
	const changed = changesOf(draft);

	/**
	 * A change only says what it touches, or it would undo what another member changed meanwhile.
	 */
	function changesOf({ name, category, state, unit, lowStockThreshold }: ProductDraft) {
		return {
			...(name.trim() !== initial.name && { name: name.trim() }),
			...(category !== initial.category && { category }),
			...(state !== initial.state && { state }),
			...(unit !== initial.unit && { unit }),
			...(lowStockThreshold !== initial.lowStockThreshold && { lowStockThreshold: Number(lowStockThreshold) }),
		};
	}

	function change(changes: Partial<ProductDraft>) {
		const next = { ...draft, ...changes };
		setDraft(next);
		onDirtyChange(Object.keys(changesOf(next)).length > 0);
	}

	return (
		<Form
			id={formId}
			route="inventory.update"
			routeParams={{ household: household.id, id: ingredient.id }}
			options={VISIT_OPTIONS}
			transform={() => changed}
			onSuccess={(page) => page.flash.error || onSaved()}
			className="flex flex-col gap-5"
		>
			{({ errors, processing }) => (
				<>
					<TextField
						label={t('common.name')}
						error={errors.name}
						value={draft.name}
						onChange={(event) => change({ name: event.target.value })}
						maxLength={100}
						required
					/>
					<div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
						<FormField label={t('common.category')} error={errors.category}>
							<CatalogSelect
								options={options.categories}
								value={draft.category}
								icon={categoryIcon}
								onValueChange={(category) => change({ category })}
							/>
						</FormField>
						<FormField label={t('common.unit')} error={errors.unit}>
							<CatalogSelect
								options={options.units}
								value={draft.unit}
								// The server converts the threshold to the new unit.
								onValueChange={(unit) => change({ unit, lowStockThreshold: initial.lowStockThreshold })}
							/>
						</FormField>
					</div>
					<Field>
						<FieldTitle id={`${formId}-state`}>{t('common.state')}</FieldTitle>
						<ToggleGroup
							variant="outline"
							spacing={1}
							aria-labelledby={`${formId}-state`}
							value={[draft.state]}
							onValueChange={(pressed) => pressed[0] && change({ state: pressed[0] })}
						>
							{options.states.map(({ value, label }) => (
								<ToggleGroupItem
									key={value}
									value={value}
									className="rounded-full bg-card px-2 text-xs font-semibold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground sm:px-3 sm:text-[13px]"
								>
									{stateIcon(value)}
									{label}
								</ToggleGroupItem>
							))}
						</ToggleGroup>
					</Field>
					<FormField label={t('inventory.low_stock_threshold')} error={errors.lowStockThreshold}>
						<InputGroup>
							<InputGroupInput
								type="number"
								inputMode="decimal"
								min={0}
								step="any"
								required
								disabled={draft.unit !== initial.unit}
								value={draft.lowStockThreshold}
								onChange={(event) => change({ lowStockThreshold: event.target.value })}
								className="tabular-nums"
							/>
							<InputGroupAddon align="inline-end">
								{t(`catalog.units.${ingredient.unit}`, { count: Number(draft.lowStockThreshold) })}
							</InputGroupAddon>
						</InputGroup>
					</FormField>
					<EditActions disabled={processing || Object.keys(changed).length === 0} onCancel={onCancel} />
					<ConfirmDeleteDialog
						title={t('inventory.delete_title')}
						description={t('inventory.delete_description', { name: ingredient.name })}
						onConfirm={destroy}
						trigger={
							<Button variant="link" className="self-center text-destructive">
								{t('inventory.delete')}
							</Button>
						}
					/>
				</>
			)}
		</Form>
	);
}
