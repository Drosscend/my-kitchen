import { CheckIcon, ChevronRightIcon, PencilIcon, PlusIcon, ShoppingBasketIcon } from 'lucide-react';
import { BatchLine } from '~/components/batch_line';
import { CategoryMark } from '~/components/category_mark';
import { PriceDialog } from '~/components/price_dialog';
import { Button } from '~/components/ui/button';
import { type Batch, type Ingredient } from '~/lib/catalog';
import { type UnitPrice, usePriceFormat } from '~/lib/prices';
import { useQuantityFormat } from '~/lib/quantities';
import { useTranslate } from '~/lib/translate';
import { useIngredientActions } from '~/lib/use_ingredient_actions';

function PricePill({ ingredient, price }: { ingredient: Ingredient; price: UnitPrice }) {
	const { perUnit } = usePriceFormat(price);

	return (
		<PriceDialog
			product={{ name: ingredient.name, ingredientId: ingredient.id }}
			trigger={
				<Button variant="secondary" className="h-10 shrink-0 rounded-full px-4 text-[15px] font-bold tabular-nums">
					{perUnit(price.cents)}
					<ChevronRightIcon data-icon="inline-end" />
				</Button>
			}
		/>
	);
}

interface IngredientOverviewProps {
	ingredient: Ingredient;
	isSaved: boolean;
	onEditProduct: () => void;
	onAddStock: () => void;
	onEditBatch: (id: Batch['id']) => void;
	onDone: () => void;
}

export function IngredientOverview({
	ingredient,
	isSaved,
	onEditProduct,
	onAddStock,
	onEditBatch,
	onDone,
}: IngredientOverviewProps) {
	const { addToShoppingList } = useIngredientActions(ingredient);
	const format = useQuantityFormat();
	const t = useTranslate();

	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-center gap-3">
				<CategoryMark category={ingredient.category} className="size-9" />
				<p className="min-w-0 flex-1 text-base text-muted-foreground">
					{t(`catalog.categories.${ingredient.category}`)} · {t(`catalog.states.${ingredient.state}`)}
				</p>
				<Button
					variant="ghost"
					size="icon"
					className="-mr-3 size-11 text-primary"
					aria-label={t('inventory.edit_product')}
					onClick={onEditProduct}
				>
					<PencilIcon className="size-5" />
				</Button>
			</div>

			<div className="flex min-h-10 items-center justify-between gap-3">
				<h3 className="text-xl tabular-nums">
					{ingredient.quantity > 0
						? t('inventory.in_stock', { amount: format.stock(ingredient) })
						: t('inventory.out_of_stock')}
				</h3>
				{ingredient.price && <PricePill ingredient={ingredient} price={ingredient.price} />}
			</div>

			<div className="-mt-3">
				<ul className="divide-y divide-dashed">
					{ingredient.batches.map((batch) => (
						<BatchLine
							key={batch.id}
							ingredient={ingredient}
							batch={batch}
							onEdit={() => onEditBatch(batch.id)}
							onFinished={onDone}
						/>
					))}
				</ul>
				<Button
					variant="link"
					size="lg"
					className="h-12 w-full justify-start rounded-none border-0 border-t border-dashed border-border px-0 text-base"
					onClick={onAddStock}
				>
					<PlusIcon />
					{t('inventory.add_stock')}
				</Button>
			</div>

			{isSaved && (
				<output className="flex items-center gap-2.5 rounded-lg bg-note-ok px-4 py-3 font-semibold text-sage-foreground">
					<CheckIcon className="size-4.5" />
					{t('inventory.saved')}
				</output>
			)}

			<Button
				variant="outline"
				size="lg"
				className="h-12 border-input bg-card text-base"
				onClick={() => {
					addToShoppingList();
					onDone();
				}}
			>
				<ShoppingBasketIcon data-icon="inline-start" />
				{t('inventory.add_to_shopping_list')}
			</Button>
		</div>
	);
}
