import { Form, useRouter } from '@adonisjs/inertia/react'
import { Trash2Icon } from 'lucide-react'
import { useState } from 'react'
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet'
import { Button } from '~/components/ui/button'
import { DialogHeader, DialogTitle } from '~/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { useHousehold } from '~/households/use_household'
import { type Catalog } from '~/inventory/catalog'
import { CatalogSelect } from '~/inventory/catalog_select'
import { categoryIcon } from '~/inventory/option_icons'
import { purchaseLabel } from '~/shopping/purchase_label'
import { type ShoppingItem } from '~/shopping/types'

interface ItemDialogProps {
  item: ShoppingItem
  catalog: Catalog
  open: boolean
  onOpenChange: (open: boolean) => void
}

function ItemForm({ item, catalog, onOpenChange }: Omit<ItemDialogProps, 'open'>) {
  const household = useHousehold()
  const router = useRouter()
  const [unit, setUnit] = useState<string>(item.unit)
  const [category, setCategory] = useState<string>(item.category)
  const isLinked = item.ingredientId !== null

  return (
    <Form
      route="shopping.update"
      routeParams={{ household: household.id, id: item.id }}
      options={{ preserveScroll: true, preserveState: true }}
      onSuccess={() => onOpenChange(false)}
      className="flex flex-col gap-6"
    >
      {({ errors, processing }) => (
        <>
          <div className="grid grid-cols-2 gap-4">
            <Field
              data-invalid={Boolean(errors.quantity)}
              data-linked={isLinked ? '' : undefined}
              className="data-linked:col-span-2"
            >
              <FieldLabel htmlFor={`item-quantity-${item.id}`}>
                {isLinked
                  ? `Quantité, en ${catalog.units.find(({ value }) => value === item.unit)?.plural}`
                  : 'Quantité'}
              </FieldLabel>
              <Input
                id={`item-quantity-${item.id}`}
                name="quantity"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                defaultValue={item.quantity}
                required
                aria-invalid={Boolean(errors.quantity)}
                className="tabular-nums"
              />
              {errors.quantity && <FieldError>{errors.quantity}</FieldError>}
            </Field>
            {!isLinked && (
              <>
                <Field>
                  <FieldLabel htmlFor={`item-unit-${item.id}`}>Unité</FieldLabel>
                  <CatalogSelect
                    id={`item-unit-${item.id}`}
                    name="unit"
                    options={catalog.units}
                    value={unit}
                    onValueChange={setUnit}
                  />
                </Field>
                <Field className="col-span-2">
                  <FieldLabel htmlFor={`item-category-${item.id}`}>Catégorie</FieldLabel>
                  <CatalogSelect
                    id={`item-category-${item.id}`}
                    name="category"
                    options={catalog.categories}
                    value={category}
                    icon={categoryIcon}
                    onValueChange={setCategory}
                  />
                </Field>
              </>
            )}
            {item.stock && (
              <p className="col-span-2 text-muted-foreground">
                Il t'en reste {purchaseLabel(item.stock, item.unit, catalog)}.
              </p>
            )}
          </div>
          <div className="flex justify-between gap-2">
            <Button
              variant="destructive"
              size="lg"
              onClick={() =>
                router.visit(
                  {
                    route: 'shopping.destroy',
                    routeParams: { household: household.id, id: item.id },
                  },
                  { preserveScroll: true, preserveState: true }
                )
              }
            >
              <Trash2Icon data-icon="inline-start" />
              Retirer
            </Button>
            <Button type="submit" size="lg" disabled={processing} className="px-5">
              OK
            </Button>
          </div>
        </>
      )}
    </Form>
  )
}

export function ItemDialog({ open, ...props }: ItemDialogProps) {
  return (
    <DialogSheet open={open} onOpenChange={props.onOpenChange}>
      <DialogSheetContent>
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{props.item.name}</DialogTitle>
        </DialogHeader>
        <ItemForm {...props} />
      </DialogSheetContent>
    </DialogSheet>
  )
}
