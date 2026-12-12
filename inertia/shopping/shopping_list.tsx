import { usePage } from '@inertiajs/react'
import { type Catalog } from '~/inventory/catalog'
import { ShoppingRow } from '~/shopping/shopping_row'
import { type ShoppingItem } from '~/shopping/types'
import { type Swatch } from '~/swatch'

const AISLE_SWATCHES = {
  produce: 'sage',
  chilled: 'cornflower',
  grocery: 'mustard',
  frozen: 'cornflower',
  other: 'neutral',
} satisfies Record<ShoppingItem['aisle'], Swatch>

interface ShoppingListProps {
  items: ShoppingItem[]
  stockOf: (item: ShoppingItem) => string | null
  catalog: Catalog
}

/**
 * One card per aisle. An item in the basket stays in its card, folded, so
 * that ticking it can be seen and taken back.
 */
export function ShoppingList({ items, stockOf, catalog }: ShoppingListProps) {
  const { flash } = usePage()
  const aisles = Map.groupBy(items, (item) => item.aisle)

  return (
    <div className="grid items-start gap-x-6 gap-y-8 md:grid-cols-2 xl:grid-cols-3">
      {[...aisles].map(([aisle, aisleItems]) => (
        <div
          key={aisle}
          data-folded={aisleItems.every((item) => item.inBasket) ? '' : undefined}
          className="foldable"
        >
          <div className="min-h-0 overflow-clip [overflow-clip-margin:1.5rem]">
            <section
              data-swatch={AISLE_SWATCHES[aisle]}
              className="relative rounded-[4px_4px_14px_4px] bg-card px-4 pt-5 pb-2 shadow-[0_1px_0_rgb(41_35_30/0.07),0_12px_22px_-14px_rgb(74_55_40/0.55)] sm:px-5"
            >
              <span
                aria-hidden
                className="magnet absolute -top-2.25 left-1/2 size-5 -translate-x-1/2"
              />
              <h2 className="mb-1 text-xl">{aisleItems[0].aisleLabel}</h2>
              <div className="-mx-2 overflow-hidden">
                <ul className="-mt-px">
                  {aisleItems.map((item) => (
                    <ShoppingRow
                      key={item.id}
                      item={item}
                      stock={stockOf(item)}
                      catalog={catalog}
                      shown={!item.inBasket}
                      justAdded={flash.listed?.id === item.id}
                    />
                  ))}
                </ul>
              </div>
            </section>
          </div>
        </div>
      ))}
    </div>
  )
}
