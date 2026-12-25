import { Head } from '@inertiajs/react';
import { Page } from '~/components/page';
import { RecipeEditor } from '~/components/recipe_editor';
import { useTranslate } from '~/lib/translate';
import { useEditingLock } from '~/lib/use_editing_lock';

export default function CreateRecipe() {
	const t = useTranslate();
	useEditingLock();

	return (
		<>
			<Head title={t('recipes.new')} />
			<Page>
				<RecipeEditor />
			</Page>
		</>
	);
}
