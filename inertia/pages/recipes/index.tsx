import { Link } from '@adonisjs/inertia/react'
import { Head } from '@inertiajs/react'
import { PlusIcon } from 'lucide-react'
import { plural } from '#utils/text'
import { Page, PageHeader } from '~/components/page'
import { Button } from '~/components/ui/button'
import { OngoingCookingSessions } from '~/cooking/ongoing_cooking_sessions'
import { type OngoingCookingSession } from '~/cooking/types'
import { useHousehold } from '~/households/use_household'
import { RecipeLibrary } from '~/recipes/recipe_library'
import { type RecipeSummary } from '~/recipes/types'
import { UnitConverter } from '~/recipes/unit_converter'
import { type InertiaProps } from '~/types'

type PageProps = InertiaProps<{
  recipes: RecipeSummary[]
  ongoingSessions: OngoingCookingSession[]
}>

export default function Recipes({ recipes, ongoingSessions }: PageProps) {
  const household = useHousehold()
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
              <Button
                nativeButton={false}
                render={<Link route="recipes.create" routeParams={{ household: household.id }} />}
              >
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
  )
}
