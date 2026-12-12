import { Autocomplete } from '@base-ui/react/autocomplete'
import { type RefObject } from 'react'
import { Field, FieldError, FieldLabel } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { categoryIcon } from '~/inventory/option_icons'
import { type Product } from '~/inventory/product'
import { StateMark } from '~/inventory/state_mark'
import { formatAmount } from '~/recipes/format'

interface ProductFieldProps {
  name: string
  suggestions: Product[]
  error?: string
  inputRef: RefObject<HTMLInputElement | null>
  onNameChange: (name: string) => void
  onPick: (product: Product) => void
  onBlur: () => void
}

export function ProductField({
  name,
  suggestions,
  error,
  inputRef,
  onNameChange,
  onPick,
  onBlur,
}: ProductFieldProps) {
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor="new-name">Nom</FieldLabel>
      <Autocomplete.Root
        items={suggestions}
        filter={null}
        value={name}
        onValueChange={(value, { reason }) => {
          if (reason !== 'item-press') {
            onNameChange(value)
          }
        }}
        itemToStringValue={(product) => product.name}
      >
        <Autocomplete.Input
          id="new-name"
          ref={inputRef}
          render={<Input />}
          placeholder="Ex : Beurre doux"
          maxLength={100}
          required
          aria-invalid={Boolean(error)}
          onBlur={onBlur}
        />
        <Autocomplete.Portal>
          <Autocomplete.Positioner sideOffset={6} className="z-50">
            <Autocomplete.Popup className="w-(--anchor-width) rounded-lg bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-foreground/10 data-empty:hidden">
              <Autocomplete.List>
                {(product: Product) => (
                  <Autocomplete.Item
                    key={`${product.name}:${product.state}`}
                    value={product}
                    onClick={() => onPick(product)}
                    className="flex h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-base outline-none data-highlighted:bg-accent lg:h-10 lg:text-sm"
                  >
                    {categoryIcon(product.category)}
                    <span className="min-w-0 flex-1 truncate font-semibold">{product.name}</span>
                    {product.ingredient && (
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        {product.ingredient.state === 'frozen' && (
                          <>
                            <StateMark state="frozen" className="size-3.5" />
                            <span className="sr-only">Congelé</span>
                          </>
                        )}
                        {product.ingredient.quantity > 0
                          ? `${formatAmount(product.ingredient.quantity)} ${product.ingredient.unitLabel}`
                          : 'Épuisé'}
                      </span>
                    )}
                  </Autocomplete.Item>
                )}
              </Autocomplete.List>
            </Autocomplete.Popup>
          </Autocomplete.Positioner>
        </Autocomplete.Portal>
      </Autocomplete.Root>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}
