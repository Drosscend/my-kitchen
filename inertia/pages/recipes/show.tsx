import { Link, useRouter } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { ArrowLeftIcon, PencilIcon, Trash2Icon } from 'lucide-react';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { Page } from '~/components/page';
import { RecipeDetail } from '~/components/recipe_detail';
import { Button } from '~/components/ui/button';
import { type Catalog } from '~/lib/catalog';
import { type RecipeCost } from '~/lib/prices';
import { type Recipe } from '~/lib/recipe_types';
import { type PantryProduct, type RecipePantryIngredient } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	recipe: Recipe;
	isPlanned: boolean;
	pantryIngredients: RecipePantryIngredient[];
	products: PantryProduct[];
	/**
	 * Null until receipts tell enough prices.
	 */
	cost: RecipeCost | null;
	catalog: Catalog;
}>;

function DeleteRecipeDialog({ id, title }: { id: string; title: string }) {
	const t = useTranslate();
	const household = useHousehold();
	const router = useRouter();

	return (
		<ConfirmDeleteDialog
			title={t('recipes.delete.title')}
			description={t('recipes.delete.description', { title })}
			onConfirm={() => router.visit({ route: 'recipes.destroy', routeParams: { household: household.id, id } })}
			trigger={
				<Button variant="ghost" size="icon" aria-label={t('recipes.delete.action', { title })}>
					<Trash2Icon className="text-muted-foreground" />
				</Button>
			}
		/>
	);
}

export default function ShowRecipe({ recipe, isPlanned, pantryIngredients, products, cost, catalog }: PageProps) {
	const t = useTranslate();
	const household = useHousehold();

	return (
		<>
			<Head title={recipe.title} />
			<Page>
				<div className="-mt-2 mb-4 flex items-center justify-between sm:mb-6">
					<Button
						variant="ghost"
						className="-ml-2.5 text-muted-foreground"
						render={<Link route="recipes.index" routeParams={{ household: household.id }} />}
					>
						<ArrowLeftIcon data-icon="inline-start" />
						{t('recipes.title')}
					</Button>
					<div className="flex items-center gap-1">
						<Button
							variant="outline"
							render={<Link route="recipes.edit" routeParams={{ household: household.id, id: recipe.id }} />}
						>
							<PencilIcon data-icon="inline-start" />
							{t('common.edit')}
						</Button>
						<DeleteRecipeDialog id={recipe.id} title={recipe.title} />
					</div>
				</div>
				<RecipeDetail
					isPlanned={isPlanned}
					recipe={recipe}
					pantryIngredients={pantryIngredients}
					products={products}
					cost={cost}
					catalog={catalog}
				/>
			</Page>
		</>
	);
}
