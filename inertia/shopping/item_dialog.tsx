import { Form, useRouter } from '@adonisjs/inertia/react';
import { Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { FormField, TextField } from '~/components/form_field';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { useHousehold } from '~/households/use_household';
import { type Catalog } from '~/inventory/catalog';
import { CatalogSelect } from '~/inventory/catalog_select';
import { categoryIcon } from '~/inventory/option_icons';
import { purchaseLabel } from '~/shopping/purchase_label';
import { type ShoppingItem } from '~/shopping/types';

interface ItemDialogProps {
	item: ShoppingItem;
	catalog: Catalog;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

function ItemForm({ item, catalog, onOpenChange }: Omit<ItemDialogProps, 'open'>) {
	const household = useHousehold();
	const router = useRouter();
	const [unit, setUnit] = useState<string>(item.unit);
	const [category, setCategory] = useState<string>(item.category);
	const isLinked = item.ingredientId !== null;

	return (
		<Form
			route="shopping.update"
			routeParams={{ household: household.id, id: item.id }}
			options={{ preserveScroll: true, preserveState: true }}
			onSuccess={(page) => page.flash.error || onOpenChange(false)}
			className="flex flex-col gap-6"
		>
			{({ errors, processing }) => (
				<>
					<div className="grid grid-cols-2 gap-4">
						<TextField
							label={
								isLinked ? `Quantité, en ${catalog.units.find(({ value }) => value === item.unit)?.plural}` : 'Quantité'
							}
							error={errors.quantity}
							className={isLinked ? 'col-span-2' : undefined}
							name="quantity"
							type="number"
							inputMode="decimal"
							min={0}
							step="any"
							defaultValue={String(item.quantity)}
							required
						/>
						{!isLinked && (
							<>
								<FormField label="Unité" error={errors.unit}>
									<CatalogSelect name="unit" options={catalog.units} value={unit} onValueChange={setUnit} />
								</FormField>
								<FormField label="Catégorie" error={errors.category} className="col-span-2">
									<CatalogSelect
										name="category"
										options={catalog.categories}
										value={category}
										icon={categoryIcon}
										onValueChange={setCategory}
									/>
								</FormField>
							</>
						)}
						{item.stock && (
							<p className="col-span-2 text-muted-foreground">
								Il t'en reste {purchaseLabel(item.stock, item.unit, catalog)}.
							</p>
						)}
					</div>
					<div className="flex justify-between gap-2">
						<Button
							variant="destructive"
							size="lg"
							onClick={() =>
								router.visit(
									{
										route: 'shopping.destroy',
										routeParams: { household: household.id, id: item.id },
									},
									{ preserveScroll: true, preserveState: true },
								)
							}
						>
							<Trash2Icon data-icon="inline-start" />
							Retirer
						</Button>
						<Button type="submit" size="lg" disabled={processing} className="px-5">
							OK
						</Button>
					</div>
				</>
			)}
		</Form>
	);
}

export function ItemDialog({ open, ...props }: ItemDialogProps) {
	return (
		<DialogSheet open={open} onOpenChange={props.onOpenChange}>
			<DialogSheetContent>
				<DialogHeader>
					<DialogTitle className="text-xl font-extrabold">{props.item.name}</DialogTitle>
				</DialogHeader>
				<ItemForm {...props} />
			</DialogSheetContent>
		</DialogSheet>
	);
}
