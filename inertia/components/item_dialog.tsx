import { CheckIcon } from 'lucide-react';
import { useState } from 'react';
import { AmountField } from '~/components/amount_field';
import { CatalogSelect } from '~/components/catalog_select';
import { CategoryMark } from '~/components/category_mark';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { FormField } from '~/components/form_field';
import { categoryIcon } from '~/components/option_icons';
import { ShopPrices } from '~/components/shop_prices';
import { StockLevel } from '~/components/stock_level';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { amountOfChoice, choiceOf } from '~/lib/amount_choice';
import { type Catalog } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { type ShoppingPrices } from '~/lib/prices';
import { measureOf } from '~/lib/shopping_stock';
import { type PlannedRecipe, type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useShoppingItemActions } from '~/lib/use_shopping_item_actions';

interface ItemDialogProps {
	item: ShoppingItem;
	recipes: PlannedRecipe[];
	prices: ShoppingPrices['items'][number] | undefined;
	catalog: Catalog;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

function ItemForm({ item, recipes, prices, catalog, onOpenChange }: Omit<ItemDialogProps, 'open'>) {
	const { want, remove } = useShoppingItemActions(item);
	const [choice, setChoice] = useState(() => choiceOf(item.wanted ?? item.usualAmount));
	const [category, setCategory] = useState<string>(item.category);
	const [isEditingCategory, setEditingCategory] = useState(false);
	const isLinked = item.ingredientId !== null;
	const options = useCatalogOptions(catalog);
	const t = useTranslate();

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				want(amountOfChoice(choice), isLinked ? undefined : category);
				onOpenChange(false);
			}}
			className="flex flex-col gap-4"
		>
			<div className="flex items-center gap-3">
				<CategoryMark category={item.category} className="size-9" />
				<p className="min-w-0 flex-1 text-muted-foreground">
					<span className="block font-semibold text-foreground">{t(`catalog.categories.${item.category}`)}</span>
					{isLinked ? <StockLevel item={item} /> : t('shopping.not_in_pantry')}
					{recipes.length > 0 && (
						<span className="block">
							{t('shopping.for_recipes', { recipes: recipes.map(({ title }) => title).join(' · ') })}
						</span>
					)}
				</p>
				{!isLinked && (
					<Button
						variant="link"
						aria-expanded={isEditingCategory}
						onClick={() => setEditingCategory(!isEditingCategory)}
					>
						{t('common.edit')}
					</Button>
				)}
			</div>
			{isEditingCategory && (
				<FormField label={t('common.category')}>
					<CatalogSelect
						options={options.categories}
						value={category}
						icon={categoryIcon}
						onValueChange={setCategory}
					/>
				</FormField>
			)}
			{prices && prices.shops.length > 0 && <ShopPrices prices={prices} />}
			<b className="text-base">{t('shopping.wanted')}</b>
			<AmountField choice={choice} catalog={catalog} measure={measureOf(item)} onChange={setChoice} />
			<Button type="submit" size="lg" className="h-12 text-base">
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
