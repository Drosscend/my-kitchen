import { useRouter } from '@adonisjs/inertia/react'
import { XIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { useHousehold } from '~/households/use_household'
import { type Catalog } from '~/inventory/catalog'
import { ItemDialog } from '~/shopping/item_dialog'
import { purchaseLabel } from '~/shopping/purchase_label'
import { type ShoppingItem } from '~/shopping/types'
import { useBasketToggle } from '~/shopping/use_basket_toggle'

interface ShoppingRowProps {
  item: ShoppingItem
  catalog: Catalog
  isShown: boolean
  isJustAdded?: boolean
}

function scrollToRow(row: HTMLLIElement | null) {
  row?.scrollIntoView({ block: 'center', behavior: 'smooth' })
}

/**
 * A ticked row stays a moment, long enough to take it back, then folds away.
 */
export function ShoppingRow({ item, catalog, isShown, isJustAdded = false }: ShoppingRowProps) {
  const household = useHousehold()
  const router = useRouter()
  const toggle = useBasketToggle(item)
  const [isEditing, setEditing] = useState(false)

  return (
    <li
      ref={isJustAdded ? scrollToRow : undefined}
      data-folded={isShown ? undefined : ''}
      data-just-added={isJustAdded ? '' : undefined}
      className="foldable rounded-md px-2 data-just-added:animate-just-added"
    >
      <div className="min-h-0 overflow-hidden">
        <div className="flex items-center gap-2 border-t border-dashed">
          <label className="flex min-h-13 min-w-0 flex-1 cursor-pointer items-center gap-3.5">
            <Checkbox
              checked={item.isInBasket}
              onCheckedChange={toggle}
              className="size-6.5 rounded-full border-2 shadow-none transition-colors duration-200 hover:border-primary"
            />
            <span className="truncate text-[17px] font-semibold transition-colors duration-200 peer-data-checked:text-muted-foreground peer-data-checked:line-through">
              {item.name}
            </span>
          </label>
          <Button
            variant="secondary"
            size="sm"
            aria-label={`Modifier ${item.name}`}
            onClick={() => setEditing(true)}
            className="rounded-full bg-muted px-3 text-muted-foreground tabular-nums hover:text-foreground"
          >
            {purchaseLabel(item.quantity, item.unit, catalog)}
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Retirer ${item.name} de la liste`}
            onClick={() =>
              router.visit(
                {
                  route: 'shopping.destroy',
                  routeParams: { household: household.id, id: item.id },
                },
                { preserveScroll: true, preserveState: true }
              )
            }
            className="rounded-full text-muted-foreground hover:text-destructive"
          >
            <XIcon />
          </Button>
        </div>
      </div>
      <ItemDialog item={item} catalog={catalog} open={isEditing} onOpenChange={setEditing} />
    </li>
  )
}
