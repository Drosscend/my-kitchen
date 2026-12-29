import { Form, useRouter } from '@adonisjs/inertia/react';
import { PlusIcon, ShoppingBasketIcon, Trash2Icon } from 'lucide-react';
import { type KeyboardEvent, useId, useState } from 'react';
import { CatalogSelect } from '~/components/catalog_select';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { ExpiryStamp } from '~/components/expiry_stamp';
import { FormField, TextField } from '~/components/form_field';
import { categoryIcon, stateIcon } from '~/components/option_icons';
import { Button } from '~/components/ui/button';
import { DialogFooter, DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { FieldError } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { type Batch, type Catalog, type Ingredient } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { withItemChanged } from '~/lib/optimistic';
import { useQuantityFormat } from '~/lib/quantities';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useIngredientActions, VISIT_OPTIONS } from '~/lib/use_ingredient_actions';

function commitOnEnter(event: KeyboardEvent<HTMLInputElement>) {
	if (event.key === 'Enter') {
		event.currentTarget.blur();
	}
}

function BatchRow({ ingredient, batch, catalog }: { ingredient: Ingredient; batch: Batch; catalog: Catalog }) {
	const household = useHousehold();
	const router = useRouter();
	const [errors, setErrors] = useState<Record<string, string>>({});
	const errorId = useId();
	const routeParams = { household: household.id, id: ingredient.id, batchId: batch.id };
	const options = useCatalogOptions(catalog);
	const format = useQuantityFormat();
	const t = useTranslate();

	function update(changes: { quantity?: number; expiresOn?: string | null; expiryKind?: string }) {
		router.visit(
			{ route: 'inventory.batches.update', routeParams },
			{ ...VISIT_OPTIONS, data: changes, onStart: () => setErrors({}), onError: setErrors },
		);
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
	}

	return (
		<li className="flex flex-col gap-1.5">
			<div className="grid grid-cols-(--batch-columns) items-center gap-2">
				<Input
					type="number"
					min={0}
					step="any"
					aria-label={t('inventory.lot.quantity_in', {
						unit: t(`catalog.units.${ingredient.unit}`, { count: ingredient.quantity }),
					})}
					defaultValue={String(batch.quantity)}
					onKeyDown={commitOnEnter}
					aria-invalid={Boolean(errors.quantity)}
					aria-describedby={errors.quantity && errorId}
					onBlur={(event) => {
						const quantity = Number(event.target.value);

						if (event.target.value === '') {
							event.target.value = String(batch.quantity);
							setErrors({});
						} else if (quantity !== batch.quantity) {
							update({ quantity });
						}
					}}
					className="tabular-nums"
				/>
				<Input
					type="date"
					aria-label={t('inventory.lot.date')}
					defaultValue={batch.expiresOn ?? ''}
					onKeyDown={commitOnEnter}
					aria-invalid={Boolean(errors.expiresOn)}
					aria-describedby={errors.expiresOn && errorId}
					onBlur={(event) => {
						const expiresOn = event.target.value || null;

						// A date half erased reads as empty, and is not a date removed.
						if (event.target.validity.badInput) {
							event.target.value = batch.expiresOn ?? '';
						} else if (expiresOn !== batch.expiresOn) {
							update({ expiresOn });
						}
					}}
					className={batch.expiryKind ? 'max-sm:col-span-2' : 'sm:col-span-2'}
				/>
				{batch.expiryKind && (
					<CatalogSelect
						options={options.expiryKinds}
						value={batch.expiryKind}
						ariaLabel={t('inventory.lot.date_kind')}
						triggerClassName="w-full max-sm:col-span-2"
						onValueChange={(expiryKind) => expiryKind !== batch.expiryKind && update({ expiryKind })}
					/>
				)}
				<ConfirmDeleteDialog
					title={t('inventory.lot.delete_title')}
					description={t('inventory.lot.delete_description', {
						amount: format.withUnit(batch.quantity, ingredient.unit),
					})}
					onConfirm={remove}
					trigger={
						<Button variant="ghost" size="icon" aria-label={t('inventory.lot.delete')}>
							<Trash2Icon className="text-muted-foreground" />
						</Button>
					}
				/>
			</div>
			{(errors.quantity || errors.expiresOn) && (
				<FieldError id={errorId}>{errors.quantity ?? errors.expiresOn}</FieldError>
			)}
			{batch.expiresOn && <ExpiryStamp {...batch} className="self-start" />}
		</li>
	);
}

function NewBatchForm({ ingredient, catalog }: { ingredient: Ingredient; catalog: Catalog }) {
	const t = useTranslate();
	const household = useHousehold();
	const options = useCatalogOptions(catalog);
	const [chosenKind, setChosenKind] = useState<string | null>(null);
	const errorId = useId();

	return (
		<Form
			route="inventory.batches.store"
			routeParams={{ household: household.id, id: ingredient.id }}
			options={VISIT_OPTIONS}
			transform={(batch) => ({
				...batch,
				// A fresh product left without a date is asked for one, unless told there is none.
				expiresOn: batch.expiresOn || ('undated' in batch || ingredient.state !== 'fresh' ? null : undefined),
			})}
			resetOnSuccess
			onSuccess={() => setChosenKind(null)}
			className="grid grid-cols-(--batch-columns) items-end gap-2"
		>
			{({ errors, processing }) => (
				<>
					<TextField
						label={t('common.quantity')}
						name="quantity"
						type="number"
						min={0}
						step="any"
						required
						aria-invalid={Boolean(errors.quantity)}
						aria-describedby={errors.quantity && errorId}
					/>
					<TextField
						label={t('expiry.label')}
						name="expiresOn"
						type="date"
						className="max-sm:col-span-2"
						aria-invalid={Boolean(errors.expiresOn)}
						aria-describedby={errors.expiresOn && errorId}
					/>
					<FormField label={t('inventory.lot.kind')} className="max-sm:col-span-2">
						<CatalogSelect
							name="expiryKind"
							options={options.expiryKinds}
							value={chosenKind ?? ingredient.defaultExpiryKind}
							onValueChange={setChosenKind}
						/>
					</FormField>
					<Button type="submit" size="icon" aria-label={t('inventory.lot.add')} disabled={processing}>
						<PlusIcon />
					</Button>
					{(errors.quantity || errors.expiresOn) && (
						<FieldError id={errorId} className="col-span-full">
							{errors.quantity ?? errors.expiresOn}
						</FieldError>
					)}
					{errors.expiresOn && (
						<Button
							type="submit"
							name="undated"
							value="1"
							variant="outline"
							disabled={processing}
							className="col-span-full justify-self-start"
						>
							{t('expiry.no_date')}
						</Button>
					)}
				</>
			)}
		</Form>
	);
}

interface IngredientDialogProps {
	ingredient: Ingredient;
	catalog: Catalog;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function IngredientDialog({ ingredient, catalog, open, onOpenChange }: IngredientDialogProps) {
	const { errors, update, updateField, addToShoppingList, destroy } = useIngredientActions(ingredient);
	const options = useCatalogOptions(catalog);
	const t = useTranslate();

	return (
		<DialogSheet open={open} onOpenChange={onOpenChange}>
			<DialogSheetContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="text-xl font-extrabold">{ingredient.name}</DialogTitle>
				</DialogHeader>

				<div className="grid grid-cols-2 gap-4">
					<TextField
						label={t('common.name')}
						error={errors.name}
						className="col-span-2"
						key={ingredient.name}
						defaultValue={ingredient.name}
						maxLength={100}
						onKeyDown={commitOnEnter}
						onBlur={(event) => {
							const name = event.target.value.trim();

							if (!name) {
								event.target.value = ingredient.name;
							} else if (name !== ingredient.name) {
								update({ name });
							}
						}}
					/>
					<FormField label={t('common.unit')}>
						<CatalogSelect
							options={options.units}
							value={ingredient.unit}
							onValueChange={(unit) => updateField('unit', unit)}
						/>
					</FormField>
					<FormField label={t('common.state')}>
						<CatalogSelect
							options={options.states}
							value={ingredient.state}
							icon={stateIcon}
							onValueChange={(state) => updateField('state', state)}
						/>
					</FormField>
					<FormField label={t('common.category')} className="col-span-2">
						<CatalogSelect
							options={options.categories}
							value={ingredient.category}
							icon={categoryIcon}
							onValueChange={(category) => updateField('category', category)}
						/>
					</FormField>
					<TextField
						label={t('inventory.low_stock_threshold', {
							unit: t(`catalog.units.${ingredient.unit}`, { count: ingredient.quantity }),
						})}
						error={errors.lowStockThreshold}
						className="col-span-2"
						key={ingredient.lowStockThreshold}
						type="number"
						min={0}
						step="any"
						defaultValue={String(ingredient.lowStockThreshold)}
						onKeyDown={commitOnEnter}
						onBlur={(event) => {
							const lowStockThreshold = Number(event.target.value);

							if (lowStockThreshold !== ingredient.lowStockThreshold) {
								update({ lowStockThreshold });
							}
						}}
					/>
				</div>

				<section className="flex flex-col gap-4 border-t pt-5 [--batch-columns:5.5rem_minmax(0,1fr)_auto] sm:[--batch-columns:5rem_minmax(9rem,1fr)_minmax(6rem,auto)_auto]">
					<h3 className="text-base">{t('inventory.lot.title')}</h3>
					{ingredient.batches.length === 0 ? (
						<p className="text-sm text-muted-foreground">{t('inventory.lot.none')}</p>
					) : (
						<ul className="flex flex-col gap-4">
							{ingredient.batches.map((batch) => (
								<BatchRow
									key={`${batch.id}:${batch.quantity}:${batch.expiresOn}`}
									ingredient={ingredient}
									batch={batch}
									catalog={catalog}
								/>
							))}
						</ul>
					)}
					<NewBatchForm ingredient={ingredient} catalog={catalog} />
				</section>

				<DialogFooter className="border-t pt-5 sm:justify-between">
					<ConfirmDeleteDialog
						title={t('inventory.delete_title')}
						description={t('inventory.delete_description', { name: ingredient.name })}
						onConfirm={destroy}
						trigger={
							<Button variant="destructive">
								<Trash2Icon data-icon="inline-start" />
								{t('inventory.delete')}
							</Button>
						}
					/>
					<Button
						variant="outline"
						onClick={() => {
							addToShoppingList();
							onOpenChange(false);
						}}
					>
						<ShoppingBasketIcon data-icon="inline-start" />
						{t('inventory.add_to_shopping')}
					</Button>
				</DialogFooter>
			</DialogSheetContent>
		</DialogSheet>
	);
}
