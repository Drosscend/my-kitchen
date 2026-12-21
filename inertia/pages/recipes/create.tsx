import { Head } from '@inertiajs/react';
import { Page } from '~/components/page';
import { useEditingLock } from '~/notifications/use_editing_lock';
import { RecipeEditor } from '~/recipes/recipe_editor';

export default function CreateRecipe() {
	useEditingLock();

	return (
		<>
			<Head title="Nouvelle recette" />
			<Page>
				<RecipeEditor />
			</Page>
		</>
	);
}
