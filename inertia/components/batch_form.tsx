import { Form, useRouter } from '@adonisjs/inertia/react';
import { useState } from 'react';
import { CatalogSelect } from '~/components/catalog_select';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { EditActions, type EditFormProps } from '~/components/edit_actions';
import { FormField, TextField } from '~/components/form_field';
import { Button } from '~/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group';
import { type Batch, type Catalog } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { withItemChanged } from '~/lib/optimistic';
import { useQuantityFormat } from '~/lib/quantities';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { VISIT_OPTIONS } from '~/lib/use_ingredient_actions';

interface BatchDraft {
	quantity: string;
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
}: EditFormProps & { batch: Batch; catalog: Catalog }) {
	const household = useHousehold();
	const router = useRouter();
	const options = useCatalogOptions(catalog);
	const format = useQuantityFormat();
	const t = useTranslate();
	const routeParams = { household: household.id, id: ingredient.id, batchId: batch.id };

	const [initial] = useState<BatchDraft>({
		quantity: String(batch.quantity),
		expiresOn: batch.expiresOn ?? '',
		expiryKind: batch.expiryKind ?? ingredient.defaultExpiryKind,
	});

	const [draft, setDraft] = useState(initial);
	const changed = changesOf(draft);

	function changesOf({ quantity, expiresOn, expiryKind }: BatchDraft) {
		return {
			...(quantity !== initial.quantity && { quantity: Number(quantity) }),
			...(expiresOn !== initial.expiresOn && { expiresOn: expiresOn || null }),
			...(expiresOn && expiryKind !== initial.expiryKind && { expiryKind }),
		};
	}

	function change(changes: Partial<BatchDraft>) {
		const next = { ...draft, ...changes };
		setDraft(next);
		onDirtyChange(Object.keys(changesOf(next)).length > 0);
	}

	function remove() {
		router.visit(
			{ route: 'inventory.batches.destroy', routeParams },
			{
				...VISIT_OPTIONS,
				optimistic: withItemChanged('ingredients', ingredient.id, (current) => ({
					...current,
					batches: current.batches.filter(({ id }) => id !== batch.id),
				})),
			},
		);
		onCancel();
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
					<FormField label={t('common.quantity')} error={errors.quantity}>
						<InputGroup>
							<InputGroupInput
								type="number"
								inputMode="decimal"
								min={0}
								step="any"
								required
								value={draft.quantity}
								onChange={(event) => change({ quantity: event.target.value })}
								className="tabular-nums"
							/>
							<InputGroupAddon align="inline-end">
								{t(`catalog.units.${ingredient.unit}`, { count: Number(draft.quantity) })}
							</InputGroupAddon>
						</InputGroup>
					</FormField>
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
					<EditActions disabled={processing || Object.keys(changed).length === 0} onCancel={onCancel} />
					<ConfirmDeleteDialog
						title={t('inventory.lot.delete_title')}
						description={t('inventory.lot.delete_description', {
							amount: format.withUnit(batch.quantity, ingredient.unit),
						})}
						onConfirm={remove}
						confirmLabel={t('common.remove')}
						trigger={
							<Button variant="link" className="self-center text-destructive">
								{t('inventory.lot.delete')}
							</Button>
						}
					/>
				</>
			)}
		</Form>
	);
}
