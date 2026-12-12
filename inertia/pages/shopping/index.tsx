import { Head } from '@inertiajs/react'
import { ShoppingBasketIcon } from 'lucide-react'
import { Page } from '~/components/page'
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '~/components/ui/empty'
import { type Catalog } from '~/inventory/catalog'
import { AddItemForm } from '~/shopping/add_item_form'
import { Basket } from '~/shopping/basket'
import { purchaseLabel } from '~/shopping/purchase_label'
import { ShoppingList } from '~/shopping/shopping_list'
import { type CommonProduct, type PantryProduct, type ShoppingItem } from '~/shopping/types'
import { type InertiaProps } from '~/types'

type PageProps = InertiaProps<{
  items: ShoppingItem[]
  pantry: PantryProduct[]
  commonProducts: CommonProduct[]
  catalog: Catalog
}>

export default function Shopping({ items, pantry, commonProducts, catalog }: PageProps) {
  const toBuy = items.filter((item) => !item.inBasket).length

  function stockOf(item: ShoppingItem) {
    const product = pantry.find(({ id }) => id === item.ingredientId)
    return product && product.quantity > 0
      ? purchaseLabel(product.quantity, product.unit, catalog)
      : null
  }

  return (
    <>
      <Head title="Courses" />
      <Page>
        <div className="mb-7 flex flex-col gap-5 sm:mb-9 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 items-baseline gap-3">
            <h1 className="text-4xl leading-none sm:text-[44px]">Courses</h1>
            {toBuy > 0 && (
              <span className="text-sm text-muted-foreground tabular-nums">{toBuy} à acheter</span>
            )}
          </div>
          <AddItemForm
            items={items}
            pantry={pantry}
            commonProducts={commonProducts}
            catalog={catalog}
          />
        </div>

        {toBuy === 0 && (
          <Empty className="rounded-xl border bg-card">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ShoppingBasketIcon />
              </EmptyMedia>
              <EmptyTitle>
                {items.length > 0 ? 'Tout est dans le panier' : 'Rien à acheter'}
              </EmptyTitle>
            </EmptyHeader>
          </Empty>
        )}

        {/* Keeps the last aisle clear of the basket bar. */}
        <div data-basket={items.length > toBuy ? '' : undefined} className="pt-1 data-basket:pb-20">
          <ShoppingList items={items} stockOf={stockOf} catalog={catalog} />
        </div>
        <Basket items={items} stockOf={stockOf} catalog={catalog} />
      </Page>
    </>
  )
}
