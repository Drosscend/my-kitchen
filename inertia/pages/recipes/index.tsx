import { Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { PlusIcon } from 'lucide-react';
import { JoinSessionDialog } from '~/components/join_session_dialog';
import { OngoingCookingSessions } from '~/components/ongoing_cooking_sessions';
import { Page, PageHeader } from '~/components/page';
import { RecipeLibrary } from '~/components/recipe_library';
import { Button } from '~/components/ui/button';
import { type OngoingCookingSession } from '~/lib/cooking_types';
import { type RecipeSummary } from '~/lib/recipe_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	recipes: RecipeSummary[];
	ongoingSessions: OngoingCookingSession[];
}>;

export default function Recipes({ recipes, ongoingSessions }: PageProps) {
	const t = useTranslate();
	const household = useHousehold();

	return (
		<>
			<Head title={t('recipes.title')} />
			<Page>
				<PageHeader
					title={t('recipes.title')}
					meta={recipes.length > 0 && t('recipes.count', { count: recipes.length })}
					actions={
						recipes.length > 0 && (
							<>
								<JoinSessionDialog />
								<Button render={<Link route="recipes.create" routeParams={{ household: household.id }} />}>
									<PlusIcon data-icon="inline-start" />
									{t('recipes.create')}
								</Button>
							</>
						)
					}
				/>
				<OngoingCookingSessions sessions={ongoingSessions} />
				<RecipeLibrary recipes={recipes} />
			</Page>
		</>
	);
}
