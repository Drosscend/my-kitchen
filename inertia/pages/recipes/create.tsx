import { Head } from '@inertiajs/react';
import { Page } from '~/components/page';
import { RecipeEditor } from '~/components/recipe_editor';
import { useEditingLock } from '~/lib/use_editing_lock';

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
