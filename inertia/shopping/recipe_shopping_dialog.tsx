import { useRouter } from '@adonisjs/inertia/react'
import { ShoppingBasketIcon } from 'lucide-react'
import { useState } from 'react'
import { formatAmount, plural } from '#utils/text'
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet'
import { Button } from '~/components/ui/button'
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog'
import { useHousehold } from '~/households/use_household'
import { CheckRow } from '~/shopping/check_row'
import { type RecipeShoppingIngredient } from '~/shopping/types'

interface RecipeShoppingDialogProps {
  recipeId: string
  ingredients: RecipeShoppingIngredient[]
}

function note({ status, amount, unit }: RecipeShoppingIngredient) {
  switch (status) {
    case 'listed':
      return 'Dans la liste'
    case 'in_stock':
      return 'En stock'
    case 'missing':
      return amount === null ? '' : `${formatAmount(amount)} ${unit ?? ''}`
  }
}

function IngredientPicker({
  recipeId,
  ingredients,
  onDone,
}: RecipeShoppingDialogProps & { onDone: () => void }) {
  const household = useHousehold()
  const router = useRouter()
  const [refs, setRefs] = useState(
    ingredients.filter(({ status }) => status === 'missing').map(({ ref }) => ref)
  )

  return (
    <>
      <ul className="-my-2 divide-y divide-dashed">
        {ingredients.map((ingredient) => (
          <li key={ingredient.ref} className="flex items-center gap-3 py-1">
            <CheckRow
              label={ingredient.name}
              checked={refs.includes(ingredient.ref)}
              onCheckedChange={(checked) =>
                setRefs((current) =>
                  checked
                    ? [...current, ingredient.ref]
                    : current.filter((ref) => ref !== ingredient.ref)
                )
              }
            />
            <span className="shrink-0 text-muted-foreground tabular-nums">{note(ingredient)}</span>
          </li>
        ))}
      </ul>
      <Button
        size="lg"
        disabled={refs.length === 0}
        onClick={() =>
          router.visit(
            {
              route: 'recipes.shopping.store',
              routeParams: { household: household.id, id: recipeId },
            },
            { preserveScroll: true, preserveState: true, data: { refs }, onSuccess: onDone }
          )
        }
      >
        Ajouter {refs.length > 0 && plural(refs.length, 'article')}
      </Button>
    </>
  )
}

export function RecipeShoppingDialog(props: RecipeShoppingDialogProps) {
  const [open, setOpen] = useState(false)

  return (
    <DialogSheet open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" size="lg" className="mt-2 mb-3 w-full bg-card">
            <ShoppingBasketIcon data-icon="inline-start" />
            Ajouter aux courses
          </Button>
        }
      />
      <DialogSheetContent>
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">Ajouter aux courses</DialogTitle>
        </DialogHeader>
        <IngredientPicker {...props} onDone={() => setOpen(false)} />
      </DialogSheetContent>
    </DialogSheet>
  )
}
