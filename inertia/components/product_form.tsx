import { Form } from '@adonisjs/inertia/react';
import { useState } from 'react';
import { CatalogSelect } from '~/components/catalog_select';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { EditActions, type EditFormProps } from '~/components/edit_actions';
import { FormField, TextField } from '~/components/form_field';
import { categoryIcon } from '~/components/option_icons';
import { StateField } from '~/components/state_field';
import { ThresholdField } from '~/components/threshold_field';
import { Button } from '~/components/ui/button';
import { canExpire, defaultState, type Catalog } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useIngredientActions, VISIT_OPTIONS } from '~/lib/use_ingredient_actions';

interface ProductDraft {
	name: string;
	category: string;
	state: string;
	lowStockThreshold: number;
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
		lowStockThreshold: ingredient.lowStockThreshold,
	});

	const [draft, setDraft] = useState(initial);
	const changed = changesOf(draft);

	/**
	 * A change only says what it touches, or it would undo what another member changed meanwhile.
	 */
	function changesOf({ name, category, state, lowStockThreshold }: ProductDraft) {
		return {
			...(name.trim() !== initial.name && { name: name.trim() }),
			...(category !== initial.category && { category }),
			...(state !== initial.state && { state }),
			...(lowStockThreshold !== initial.lowStockThreshold && { lowStockThreshold }),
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
					<FormField label={t('common.category')} error={errors.category}>
						<CatalogSelect
							options={options.categories}
							value={draft.category}
							icon={categoryIcon}
							onValueChange={(category) =>
								change({ category, ...(!canExpire(initial.category) && { state: defaultState(catalog, category) }) })
							}
						/>
					</FormField>
					<StateField
						category={draft.category}
						state={draft.state}
						catalog={catalog}
						onChange={(state) => change({ state })}
					/>
					<ThresholdField
						ingredient={ingredient}
						threshold={draft.lowStockThreshold}
						error={errors.lowStockThreshold}
						onChange={(lowStockThreshold) => change({ lowStockThreshold })}
					/>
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
