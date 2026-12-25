import { Head } from '@inertiajs/react';
import { Page } from '~/components/page';
import { RecipeEditor } from '~/components/recipe_editor';
import { type Recipe } from '~/lib/recipe_types';
import { useEditingLock } from '~/lib/use_editing_lock';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{ recipe: Recipe }>;

export default function EditRecipe({ recipe }: PageProps) {
	useEditingLock();

	return (
		<>
			<Head title={recipe.title} />
			<Page>
				<RecipeEditor recipe={recipe} />
			</Page>
		</>
	);
}
