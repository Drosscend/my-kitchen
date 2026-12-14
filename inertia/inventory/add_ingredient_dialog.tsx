import { PlusIcon } from 'lucide-react'
import { useRef } from 'react'
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet'
import { Button } from '~/components/ui/button'
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog'
import { type Catalog, type CommonProduct, type Ingredient } from '~/inventory/catalog'
import { IngredientForm } from '~/inventory/ingredient_form'
import { usesTouch } from '~/touch'

interface AddIngredientDialogProps {
  ingredients: Ingredient[]
  catalog: Catalog
  commonProducts: CommonProduct[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddIngredientDialog({
  ingredients,
  catalog,
  commonProducts,
  open,
  onOpenChange,
}: AddIngredientDialogProps) {
  const nameInput = useRef<HTMLInputElement>(null)

  return (
    <DialogSheet open={open} onOpenChange={onOpenChange}>
      <DialogTrigger
        render={
          <Button
            size="lg"
            className="max-md:fixed max-md:right-4 max-md:bottom-[calc(5rem+env(safe-area-inset-bottom))] max-md:z-30 max-md:size-14 max-md:rounded-full max-md:px-0! max-md:shadow-[0_12px_28px_-10px_rgb(41_35_30/0.5)]"
          >
            <PlusIcon data-icon="inline-start" className="max-md:size-6" />
            <span className="max-md:sr-only">Ajouter</span>
          </Button>
        }
      />
      <DialogSheetContent
        initialFocus={() => usesTouch() || nameInput.current}
        className="sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">Ajouter au garde-manger</DialogTitle>
        </DialogHeader>
        <IngredientForm
          ingredients={ingredients}
          catalog={catalog}
          commonProducts={commonProducts}
          nameInput={nameInput}
        />
      </DialogSheetContent>
    </DialogSheet>
  )
}
