import { Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { PlusIcon } from 'lucide-react';
import { plural } from '#core/text';
import { OngoingCookingSessions } from '~/components/ongoing_cooking_sessions';
import { Page, PageHeader } from '~/components/page';
import { RecipeLibrary } from '~/components/recipe_library';
import { Button } from '~/components/ui/button';
import { UnitConverter } from '~/components/unit_converter';
import { type OngoingCookingSession } from '~/lib/cooking_types';
import { type RecipeSummary } from '~/lib/recipe_types';
import { useHousehold } from '~/lib/use_household';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	recipes: RecipeSummary[];
	ongoingSessions: OngoingCookingSession[];
}>;

export default function Recipes({ recipes, ongoingSessions }: PageProps) {
	const household = useHousehold();

	return (
		<>
			<Head title="Recettes" />
			<Page>
				<PageHeader
					title="Recettes"
					meta={recipes.length > 0 && plural(recipes.length, 'recette')}
					actions={
						<>
							<UnitConverter />
							<Button render={<Link route="recipes.create" routeParams={{ household: household.id }} />}>
								<PlusIcon data-icon="inline-start" />
								Créer
							</Button>
						</>
					}
				/>
				<OngoingCookingSessions sessions={ongoingSessions} />
				<RecipeLibrary recipes={recipes} />
			</Page>
		</>
	);
}
