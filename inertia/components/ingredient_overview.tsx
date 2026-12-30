import { CheckIcon, ChevronRightIcon, PencilIcon, PlusIcon, ShoppingBasketIcon } from 'lucide-react';
import { CategoryMark } from '~/components/category_mark';
import { ExpiryStamp } from '~/components/expiry_stamp';
import { PriceDialog } from '~/components/price_dialog';
import { Button } from '~/components/ui/button';
import { type Batch, type Ingredient } from '~/lib/catalog';
import { type UnitPrice, usePriceFormat } from '~/lib/prices';
import { useQuantityFormat } from '~/lib/quantities';
import { useTranslate } from '~/lib/translate';
import { useIngredientActions } from '~/lib/use_ingredient_actions';
import { useInventorySettings } from '~/lib/use_inventory_settings';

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
	const settings = useInventorySettings();
	const { addToShoppingList, removeBatch } = useIngredientActions(ingredient);
	const format = useQuantityFormat();
	const t = useTranslate();

	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-center gap-3.5">
				<CategoryMark category={ingredient.category} className="size-11.5" />
				<p className="min-w-0 flex-1 text-muted-foreground">
					<span className="block text-3xl leading-tight font-extrabold tracking-tight text-foreground font-stretch-80% tabular-nums">
						{ingredient.quantity > 0 ? format.stock(ingredient) : t('inventory.out_of_stock')}
					</span>
					<span className="block">{t(`catalog.categories.${ingredient.category}`)}</span>
					<span className="block">{t(`catalog.states.${ingredient.state}`)}</span>
				</p>
				{ingredient.price && <PricePill ingredient={ingredient} price={ingredient.price} />}
			</div>

			{ingredient.batches.length > 0 && (
				<ul className="divide-y divide-dashed">
					{ingredient.batches.map((batch) => (
						<li key={batch.id} className="flex items-center gap-2">
							<button
								type="button"
								onClick={() => onEditBatch(batch.id)}
								className="flex min-h-13 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
							>
								<span className="min-w-0 flex-1 truncate text-base font-semibold tabular-nums">
									{format.amount(batch)}
								</span>
								{settings.tracksExpiry && <ExpiryStamp {...batch} />}
								<ChevronRightIcon className="size-4.5 text-muted-foreground" />
							</button>
							{batch.isUrgent && (
								<Button
									variant="outline"
									aria-label={t('common.labelled', { label: t('inventory.lot.finish'), value: format.amount(batch) })}
									onClick={() => {
										removeBatch(batch.id, true);
										onDone();
									}}
									className="h-11 rounded-full bg-card px-4 text-[15px]"
								>
									<CheckIcon data-icon="inline-start" />
									{t('inventory.lot.finish')}
								</Button>
							)}
						</li>
					))}
				</ul>
			)}

			<div className="grid gap-2.5 sm:grid-cols-2">
				<Button size="lg" className="h-12 text-base" onClick={onAddStock}>
					<PlusIcon data-icon="inline-start" />
					{t('inventory.add_stock')}
				</Button>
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
					{t('inventory.add_to_shopping')}
				</Button>
			</div>

			{isSaved && (
				<output className="flex items-center gap-2.5 rounded-lg bg-note-ok px-4 py-3 font-semibold text-sage-foreground">
					<CheckIcon className="size-4.5" />
					{t('inventory.saved')}
				</output>
			)}

			<div className="flex justify-center border-t border-dashed pt-2">
				<Button variant="link" size="lg" onClick={onEditProduct}>
					<PencilIcon data-icon="inline-start" />
					{t('inventory.edit_product')}
				</Button>
			</div>
		</div>
	);
}
