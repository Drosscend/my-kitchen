import { Form, useRouter } from '@adonisjs/inertia/react';
import { Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { CatalogSelect } from '~/components/catalog_select';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { FormField, TextField } from '~/components/form_field';
import { categoryIcon } from '~/components/option_icons';
import { RichText } from '~/components/rich_text';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { type Catalog } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { useQuantityFormat } from '~/lib/quantities';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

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

	const options = useCatalogOptions(catalog);
	const format = useQuantityFormat();
	const t = useTranslate();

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
								isLinked
									? t('shopping.quantity_in', { unit: t(`catalog.units.${item.unit}`, { count: 2 }) })
									: t('common.quantity')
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
								<FormField label={t('common.unit')} error={errors.unit}>
									<CatalogSelect name="unit" options={options.units} value={unit} onValueChange={setUnit} />
								</FormField>
								<FormField label={t('common.category')} error={errors.category} className="col-span-2">
									<CatalogSelect
										name="category"
										options={options.categories}
										value={category}
										icon={categoryIcon}
										onValueChange={setCategory}
									/>
								</FormField>
							</>
						)}
						{item.stock && (
							<p className="col-span-2 text-muted-foreground">
								<RichText id="shopping.stock_left" values={{ amount: format.inStock(item.stock, item.unit) }} />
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
							{t('common.remove')}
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
