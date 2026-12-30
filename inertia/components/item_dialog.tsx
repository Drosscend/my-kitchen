import { Form } from '@adonisjs/inertia/react';
import { Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { AmountField } from '~/components/amount_field';
import { CatalogSelect } from '~/components/catalog_select';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { FormField } from '~/components/form_field';
import { categoryIcon } from '~/components/option_icons';
import { RichText } from '~/components/rich_text';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { amountOfChoice, choiceOf } from '~/lib/amount_choice';
import { type Catalog } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { useQuantityFormat } from '~/lib/quantities';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useShoppingItemActions } from '~/lib/use_shopping_item_actions';

interface ItemDialogProps {
	item: ShoppingItem;
	catalog: Catalog;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

function ItemForm({ item, catalog, onOpenChange }: Omit<ItemDialogProps, 'open'>) {
	const household = useHousehold();
	const { remove } = useShoppingItemActions(item);
	const [choice, setChoice] = useState(() => choiceOf(item));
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
			transform={(data) => ({ category: data.category, ...amountOfChoice(choice) })}
			onSuccess={(page) => page.flash.error || onOpenChange(false)}
			className="flex flex-col gap-6"
		>
			{({ errors, processing }) => (
				<>
					<div className="flex flex-col gap-4">
						<AmountField
							choice={choice}
							catalog={catalog}
							measure={null}
							error={errors.quantity}
							onChange={setChoice}
						/>
						{!isLinked && (
							<FormField label={t('common.category')} error={errors.category}>
								<CatalogSelect
									name="category"
									options={options.categories}
									value={category}
									icon={categoryIcon}
									onValueChange={setCategory}
								/>
							</FormField>
						)}
						{item.stock && (
							<p className="text-muted-foreground">
								<RichText id="shopping.stock_left" values={{ amount: format.inStock(item.stock) }} />
							</p>
						)}
					</div>
					<div className="flex justify-between gap-2">
						<Button variant="destructive" size="lg" onClick={remove}>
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
