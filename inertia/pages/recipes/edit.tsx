import { Head } from '@inertiajs/react';
import { Page } from '~/components/page';
import { useEditingLock } from '~/notifications/use_editing_lock';
import { RecipeEditor } from '~/recipes/recipe_editor';
import { type Recipe } from '~/recipes/types';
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
