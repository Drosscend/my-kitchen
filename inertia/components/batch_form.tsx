import { Form } from '@adonisjs/inertia/react';
import { useState } from 'react';
import { AmountField } from '~/components/amount_field';
import { CatalogSelect } from '~/components/catalog_select';
import { EditActions, type EditFormProps } from '~/components/edit_actions';
import { FormField, TextField } from '~/components/form_field';
import { Button } from '~/components/ui/button';
import { amountOfChoice, choiceOf, isSameChoice, type AmountChoice } from '~/lib/amount_choice';
import { canExpire, type Batch, type Catalog } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useIngredientActions, VISIT_OPTIONS } from '~/lib/use_ingredient_actions';
import { useInventorySettings } from '~/lib/use_inventory_settings';

interface BatchDraft {
	choice: AmountChoice;
	/**
	 * Empty for no date, as the date field gives it.
	 */
	expiresOn: string;
	expiryKind: string;
}

export function BatchForm({
	ingredient,
	batch,
	catalog,
	formId,
	onDirtyChange,
	onCancel,
	onSaved,
	onRemoved,
}: EditFormProps & { batch: Batch; catalog: Catalog; onRemoved: () => void }) {
	const household = useHousehold();
	const settings = useInventorySettings();
	const options = useCatalogOptions(catalog);
	const { removeBatch } = useIngredientActions(ingredient);
	const t = useTranslate();
	const routeParams = { household: household.id, id: ingredient.id, batchId: batch.id };

	const [initial] = useState<BatchDraft>({
		choice: choiceOf(batch),
		expiresOn: batch.expiresOn ?? '',
		expiryKind: batch.expiryKind ?? ingredient.defaultExpiryKind,
	});

	const [draft, setDraft] = useState(initial);
	const changed = changesOf(draft);

	function changesOf({ choice, expiresOn, expiryKind }: BatchDraft) {
		return {
			...(!isSameChoice(choice, initial.choice) && amountOfChoice(choice)),
			...(expiresOn !== initial.expiresOn && { expiresOn: expiresOn || null }),
			...(expiresOn && expiryKind !== initial.expiryKind && { expiryKind }),
		};
	}

	function change(changes: Partial<BatchDraft>) {
		const next = { ...draft, ...changes };
		setDraft(next);
		onDirtyChange(Object.keys(changesOf(next)).length > 0);
	}

	return (
		<Form
			id={formId}
			route="inventory.batches.update"
			routeParams={routeParams}
			options={VISIT_OPTIONS}
			transform={() => changed}
			onSuccess={(page) => page.flash.error || onSaved()}
			className="flex flex-col gap-5"
		>
			{({ errors, processing }) => (
				<>
					<AmountField
						choice={draft.choice}
						catalog={catalog}
						measure={ingredient.batches.length > 1 && ingredient.unit !== 'piece' ? ingredient.unit : null}
						error={errors.quantity}
						onChange={(choice) => change({ choice })}
					/>
					{settings.tracksExpiry && canExpire(ingredient.category) && (
						<div className="grid grid-cols-[minmax(0,1fr)_7rem] items-start gap-3">
							<TextField
								label={t('expiry.label')}
								error={errors.expiresOn}
								type="date"
								value={draft.expiresOn}
								onChange={(event) => change({ expiresOn: event.target.value })}
							/>
							<FormField label={t('inventory.lot.date_kind')} error={errors.expiryKind}>
								<CatalogSelect
									options={options.expiryKinds}
									value={draft.expiryKind}
									onValueChange={(expiryKind) => change({ expiryKind })}
								/>
							</FormField>
						</div>
					)}
					<EditActions disabled={processing || Object.keys(changed).length === 0} onCancel={onCancel} />
					<Button
						variant="link"
						className="h-11 self-center text-destructive"
						onClick={() => {
							removeBatch(batch.id, false);
							onRemoved();
						}}
					>
						{t('common.remove')}
					</Button>
				</>
			)}
		</Form>
	);
}
