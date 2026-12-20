import { client } from '~/client'
import { CopyButton } from '~/components/copy_button'
import { useHousehold } from '~/households/use_household'

async function fetchMarkdown(household: string) {
  const response = await fetch(client.urlFor('inventory.markdown', { household }), {
    headers: { accept: 'text/markdown' },
  })

  if (!response.ok) {
    throw new Error(`Inventory export failed with status ${response.status}`)
  }

  return response.text()
}

export function CopyPantryButton({ disabled }: { disabled: boolean }) {
  const household = useHousehold()
  return (
    <CopyButton
      text={() => fetchMarkdown(household.id)}
      label="Copier mon garde-manger"
      size="lg"
      disabled={disabled}
      className="max-md:hidden"
    />
  )
}
