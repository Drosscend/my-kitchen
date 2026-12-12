import { ShoppingBasketIcon } from 'lucide-react'
import { useState } from 'react'
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet'
import { Button } from '~/components/ui/button'
import { DialogHeader, DialogTitle } from '~/components/ui/dialog'
import { type Catalog } from '~/inventory/catalog'
import { ShoppingRow } from '~/shopping/shopping_row'
import { StorePurchasesForm } from '~/shopping/store_purchases_form'
import { type ShoppingItem } from '~/shopping/types'

interface BasketProps {
  items: ShoppingItem[]
  stockOf: (item: ShoppingItem) => string | null
  catalog: Catalog
}

/**
 * What was picked in the store: a bar within thumb reach, its content to
 * put something back, then the way to the pantry.
 */
export function Basket({ items, stockOf, catalog }: BasketProps) {
  const [dialog, setDialog] = useState<'content' | 'store' | null>(null)
  const picked = items.filter((item) => item.inBasket)

  return (
    <>
      {picked.length > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 animate-in px-3 pb-4 duration-350 ease-[cubic-bezier(0.32,0.72,0,1)] fade-in-0 slide-in-from-bottom-full motion-reduce:animate-none md:bottom-0 md:pb-6">
          <div className="pointer-events-auto mx-auto flex max-w-lg items-center gap-2 rounded-2xl bg-card p-2 shadow-[0_12px_28px_-10px_rgb(41_35_30/0.5)] ring-1 ring-foreground/10">
            <Button
              variant="ghost"
              onClick={() => setDialog('content')}
              className="h-11 min-w-0 flex-1 justify-start gap-2.5 rounded-xl px-3 text-[15px] font-semibold"
            >
              <ShoppingBasketIcon className="size-5" />
              Panier
              <span className="inline-grid h-6 min-w-6 place-items-center rounded-full bg-cornflower px-1.5 text-sm font-bold tabular-nums">
                {picked.length}
              </span>
            </Button>
            <Button onClick={() => setDialog('store')} className="h-11 rounded-xl px-4 text-[15px]">
              Ranger les achats
            </Button>
          </div>
        </div>
      )}

      <DialogSheet
        open={dialog === 'content' && picked.length > 0}
        onOpenChange={() => setDialog(null)}
      >
        <DialogSheetContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold">Dans le panier</DialogTitle>
          </DialogHeader>
          <div className="-mx-2 -my-2 overflow-hidden">
            <ul className="-mt-px">
              {items.map((item) => (
                <ShoppingRow
                  key={item.id}
                  item={item}
                  stock={stockOf(item)}
                  catalog={catalog}
                  shown={item.inBasket}
                />
              ))}
            </ul>
          </div>
          <Button onClick={() => setDialog('store')} className="h-11 text-[15px]">
            Ranger les achats
          </Button>
        </DialogSheetContent>
      </DialogSheet>

      <DialogSheet open={dialog === 'store'} onOpenChange={() => setDialog(null)}>
        <DialogSheetContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold">Ranger les achats</DialogTitle>
          </DialogHeader>
          <StorePurchasesForm items={picked} catalog={catalog} onDone={() => setDialog(null)} />
        </DialogSheetContent>
      </DialogSheet>
    </>
  )
}
