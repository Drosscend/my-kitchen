import { useRouter } from '@adonisjs/inertia/react'
import { usePage } from '@inertiajs/react'
import { HouseIcon } from 'lucide-react'
import { client } from '~/client'
import { CatalogSelect } from '~/inventory/catalog_select'

/**
 * Opens the section on screen in another household. Shown only to a
 * member of several households.
 */
export function HouseholdSwitcher() {
  const { url, props } = usePage()
  const router = useRouter()
  const { household, households } = props

  if (!household || !households || households.length < 2) {
    return null
  }

  const section = (['shopping', 'recipes'] as const).find((candidate) =>
    url.startsWith(client.urlFor(`${candidate}.index`, { household: household.id }))
  )

  return (
    <CatalogSelect
      options={households.map(({ id, name }) => ({ value: id, label: name }))}
      value={household.id}
      ariaLabel="Foyer"
      icon={() => <HouseIcon className="text-muted-foreground" />}
      triggerClassName="max-w-48 min-w-0"
      onValueChange={(id) =>
        router.visit({
          route: section ? `${section}.index` : 'inventory.index',
          routeParams: { household: id },
        })
      }
    />
  )
}
