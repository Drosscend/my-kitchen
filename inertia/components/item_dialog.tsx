import { Link } from '@adonisjs/inertia/react';
import { CheckIcon } from 'lucide-react';
import { useState } from 'react';
import { AmountField } from '~/components/amount_field';
import { AmountQuestion } from '~/components/amount_question';
import { CatalogSelect } from '~/components/catalog_select';
import { CategoryMark } from '~/components/category_mark';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { FormField, TextField } from '~/components/form_field';
import { categoryIcon } from '~/components/option_icons';
import { ShopPrices } from '~/components/shop_prices';
import { StockLevel } from '~/components/stock_level';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { amountOfChoice, choiceOf, isSameChoice } from '~/lib/amount_choice';
import { type Catalog } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { type ShoppingPrices } from '~/lib/prices';
import { measureOf } from '~/lib/shopping_stock';
import { type PlannedRecipe, type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { type ItemDetails, useShoppingItemActions } from '~/lib/use_shopping_item_actions';

interface ItemDialogProps {
	item: ShoppingItem;
	recipes: PlannedRecipe[];
	prices: ShoppingPrices['items'][number] | undefined;
	catalog: Catalog;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

function ItemForm({ item, recipes, prices, catalog, onOpenChange }: Omit<ItemDialogProps, 'open'>) {
	const household = useHousehold();
	const { change, remove } = useShoppingItemActions(item);
	const [initialChoice] = useState(() => choiceOf(item.wanted ?? item.usualAmount));
	const [choice, setChoice] = useState(initialChoice);
	const [details, setDetails] = useState<ItemDetails>({});
	const [isEditing, setEditing] = useState(false);
	const options = useCatalogOptions(catalog);
	const t = useTranslate();

	/**
	 * Saving as it stands takes the amount on screen. Beside a new name or category, only an amount somebody changed counts.
	 */
	function save() {
		const isAmountSaid = !isSameChoice(choice, initialChoice) || Object.keys(details).length === 0;
		change({ ...details, ...(isAmountSaid && { wanted: amountOfChoice(choice) }) });
		onOpenChange(false);
	}

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				save();
			}}
			data-wanting
			className="flex flex-col gap-4"
		>
			<AmountQuestion kind="wanted" />
			<AmountField choice={choice} catalog={catalog} measure={measureOf(item)} onChange={setChoice} />
			<div className="flex items-center gap-3">
				<CategoryMark category={item.category} className="size-9" />
				<p className="min-w-0 flex-1 text-muted-foreground">
					<span className="block font-semibold text-foreground">{t(`catalog.categories.${item.category}`)}</span>
					{item.ingredientId ? <StockLevel item={item} /> : t('shopping.not_in_pantry')}
					{recipes.length > 0 && (
						<span className="block">
							{t('shopping.for_recipes', { recipes: recipes.map(({ title }) => title).join(' · ') })}
						</span>
					)}
				</p>
				{item.ingredientId ? (
					<Button
						variant="link"
						render={
							<Link
								route="inventory.index"
								routeParams={{ household: household.id }}
								qs={{ ingredient: item.ingredientId }}
							/>
						}
					>
						{t('common.edit')}
					</Button>
				) : (
					<Button variant="link" aria-expanded={isEditing} onClick={() => setEditing(!isEditing)}>
						{t('common.edit')}
					</Button>
				)}
			</div>
			{isEditing && (
				<>
					{!item.isNeeded && (
						<TextField
							label={t('common.name')}
							required
							pattern=".*\S.*"
							maxLength={100}
							value={details.name ?? item.name}
							onChange={(event) => setDetails({ ...details, name: event.target.value })}
						/>
					)}
					<FormField label={t('common.category')}>
						<CatalogSelect
							options={options.categories}
							value={details.category ?? item.category}
							icon={categoryIcon}
							onValueChange={(category) => setDetails({ ...details, category })}
						/>
					</FormField>
				</>
			)}
			{prices && prices.shops.length > 0 && <ShopPrices prices={prices} />}
			<Button type="submit" size="lg">
				<CheckIcon data-icon="inline-start" />
				{t('common.save')}
			</Button>
			<Button variant="link" className="self-center text-destructive" onClick={remove}>
				{t('shopping.remove')}
			</Button>
		</form>
	);
}

export function ItemDialog({ open, ...props }: ItemDialogProps) {
	return (
		<DialogSheet open={open} onOpenChange={props.onOpenChange}>
			<DialogSheetContent>
				<DialogHeader>
					<DialogTitle className="pr-8 text-xl font-extrabold">{props.item.name}</DialogTitle>
				</DialogHeader>
				<ItemForm {...props} />
			</DialogSheetContent>
		</DialogSheet>
	);
}
