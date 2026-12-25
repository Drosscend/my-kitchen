import { useState } from 'react';
import { CategoryMark } from '~/components/category_mark';
import { ExpiryStamp } from '~/components/expiry_stamp';
import { IngredientDialog } from '~/components/ingredient_dialog';
import { type Catalog, type Ingredient } from '~/lib/catalog';
import { useQuantityFormat } from '~/lib/quantities';

export interface Addition {
	ingredientId: string;
	quantity: number;
	unit: string;
	expiresOn: string | null;
}

function AddedRow({ addition, ingredient, catalog }: { addition: Addition; ingredient: Ingredient; catalog: Catalog }) {
	const format = useQuantityFormat();
	const [isDialogOpen, setDialogOpen] = useState(false);
	const batch = ingredient.batches.find(({ expiresOn }) => expiresOn === addition.expiresOn);

	return (
		<li>
			<button
				type="button"
				aria-label={`Modifier ${ingredient.name}`}
				onClick={() => setDialogOpen(true)}
				className="flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
			>
				<CategoryMark category={ingredient.category} className="size-6" />
				<span className="min-w-0 flex-1 truncate text-base font-semibold">{ingredient.name}</span>
				<span className="text-muted-foreground tabular-nums">{format.toBuy(addition.quantity, addition.unit)}</span>
				{batch && <ExpiryStamp {...batch} />}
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
			<h3 className="text-base">Ajoutés ({rows.length})</h3>
			<ul className="divide-y divide-dashed">
				{rows.map((row) => (
					<AddedRow key={row.key} addition={row.addition} ingredient={row.ingredient} catalog={catalog} />
				))}
			</ul>
		</section>
	);
}
