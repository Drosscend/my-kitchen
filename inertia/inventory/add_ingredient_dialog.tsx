import { PlusIcon } from 'lucide-react'
import { useRef } from 'react'
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet'
import { Button } from '~/components/ui/button'
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog'
import { type Catalog, type CommonProduct, type Ingredient } from '~/inventory/catalog'
import { IngredientForm } from '~/inventory/ingredient_form'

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
          <Button size="lg">
            <PlusIcon data-icon="inline-start" />
            Ajouter
          </Button>
        }
      />
      <DialogSheetContent
        initialFocus={() => !matchMedia('(pointer: fine)').matches || nameInput.current}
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
