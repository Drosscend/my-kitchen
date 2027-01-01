import { useState } from 'react';
import { CategoryMark } from '~/components/category_mark';
import { ExpiryStamp } from '~/components/expiry_stamp';
import { IngredientDialog } from '~/components/ingredient_dialog';
import { RichText } from '~/components/rich_text';
import { type Amount } from '~/lib/amount_choice';
import { canExpire, type Catalog, type Ingredient } from '~/lib/catalog';
import { useQuantityFormat } from '~/lib/quantities';
import { useTranslate } from '~/lib/translate';
import { useInventorySettings } from '~/lib/use_inventory_settings';

export interface Addition {
	ingredientId: string;
	amount: Amount;
	expiresOn: string | null;
}

function AddedRow({ addition, ingredient, catalog }: { addition: Addition; ingredient: Ingredient; catalog: Catalog }) {
	const settings = useInventorySettings();
	const t = useTranslate();
	const format = useQuantityFormat();
	const [isDialogOpen, setDialogOpen] = useState(false);
	const batch = ingredient.batches.find(({ expiresOn }) => expiresOn === addition.expiresOn);

	return (
		<li>
			<button
				type="button"
				aria-label={t('common.edit_name', { name: ingredient.name })}
				onClick={() => setDialogOpen(true)}
				className="flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
			>
				<CategoryMark category={ingredient.category} className="size-6" />
				<span className="min-w-0 flex-1 truncate text-base font-semibold">{ingredient.name}</span>
				<span className="text-muted-foreground tabular-nums">{format.toBuy(addition.amount)}</span>
				{settings.tracksExpiry && canExpire(ingredient.category) && batch && <ExpiryStamp {...batch} />}
			</button>
			<IngredientDialog ingredient={ingredient} catalog={catalog} open={isDialogOpen} onOpenChange={setDialogOpen} />
		</li>
	);
}

interface AddedListProps {
	additions: Addition[];
	ingredients: Ingredient[];
	catalog: Catalog;
}

export function AddedList({ additions, ingredients, catalog }: AddedListProps) {
	const rows = additions.flatMap((addition, index) => {
		const ingredient = ingredients.find(({ id }) => id === addition.ingredientId);

		return ingredient ? [{ addition, ingredient, key: additions.length - index }] : [];
	});

	if (rows.length === 0) {
		return null;
	}

	return (
		<section className="flex flex-col gap-1.5 border-t pt-5">
			<h3 className="text-base">
				<RichText id="inventory.added_count" values={{ count: rows.length }} />
			</h3>
			<ul className="divide-y divide-dashed">
				{rows.map((row) => (
					<AddedRow key={row.key} addition={row.addition} ingredient={row.ingredient} catalog={catalog} />
				))}
			</ul>
		</section>
	);
}
