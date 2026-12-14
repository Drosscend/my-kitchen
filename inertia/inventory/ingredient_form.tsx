import { Form } from '@adonisjs/inertia/react'
import { type Page } from '@inertiajs/core'
import { CheckIcon, MinusIcon, PlusIcon } from 'lucide-react'
import { type KeyboardEvent, type MouseEvent, type RefObject, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Button } from '~/components/ui/button'
import { Field, FieldError, FieldLabel, FieldTitle } from '~/components/ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '~/components/ui/input-group'
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group'
import { AddedList, type Addition } from '~/inventory/added_list'
import {
  defaultState,
  type Catalog,
  type CommonProduct,
  type Ingredient,
} from '~/inventory/catalog'
import { CatalogSelect } from '~/inventory/catalog_select'
import { daysUntil } from '~/inventory/expiry'
import { ExpiryChoice } from '~/inventory/expiry_choice'
import { ExpiryStamp } from '~/inventory/expiry_stamp'
import { categoryIcon, stateIcon } from '~/inventory/option_icons'
import {
  findIngredient,
  inState,
  recognizeProduct,
  suggestProducts,
  type Product,
} from '~/inventory/product'
import { ProductField } from '~/inventory/product_field'
import { VISIT_OPTIONS } from '~/inventory/use_ingredient_actions'
import { formatAmount } from '~/recipes/format'
import { usesTouch } from '~/touch'

interface Draft {
  name: string
  /**
   * Null while the name is being typed.
   */
  product: Product | null
  quantity: string
  /**
   * Undefined until chosen, null for no date.
   */
  expiresOn: string | null | undefined
  editing: boolean
  missing: 'category' | 'date' | null
}

const EMPTY_DRAFT: Draft = {
  name: '',
  product: null,
  quantity: '',
  expiresOn: undefined,
  editing: false,
  missing: null,
}

/**
 * On a touch screen, the keyboard key only puts the keyboard away: the rest
 * of the form is picked by touch.
 */
function closeKeyboardOnEnter(event: KeyboardEvent<HTMLInputElement>) {
  if (event.key === 'Enter' && usesTouch()) {
    event.preventDefault()
    event.currentTarget.blur()
  }
}

function draftOf(product: Product): Draft {
  return {
    name: product.name,
    product,
    quantity: product.quantity === null ? '' : String(product.quantity),
    expiresOn: product.state === 'fresh' ? undefined : null,
    editing: product.category === '',
    missing: null,
  }
}

interface IngredientFormProps {
  ingredients: Ingredient[]
  catalog: Catalog
  commonProducts: CommonProduct[]
  nameInput: RefObject<HTMLInputElement | null>
}

/**
 * Adds one product after another: naming a known one fills in everything
 * but the date of a fresh product.
 */
export function IngredientForm({
  ingredients,
  catalog,
  commonProducts,
  nameInput,
}: IngredientFormProps) {
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [additions, setAdditions] = useState<Addition[]>([])
  const [addedName, setAddedName] = useState<string | null>(null)
  const quantityInput = useRef<HTMLInputElement>(null)
  const { name, product, quantity, expiresOn, editing, missing } = draft
  const state = product?.state ?? 'fresh'
  const ingredient = product?.ingredient
  const pack = product?.quantity ?? 1

  function change(changes: Partial<Draft>) {
    setDraft({ ...draft, ...changes })
  }

  function recognize() {
    setDraft((current) => {
      if (current.product || !current.name.trim()) {
        return current
      }

      const recognized = draftOf(recognizeProduct(current.name, ingredients, commonProducts))
      return current.expiresOn === undefined
        ? recognized
        : { ...recognized, expiresOn: current.expiresOn }
    })
  }

  function leaveName() {
    // Unfolding the product moves the buttons: the one being pressed gets its click first.
    if (document.querySelector('button:active')) {
      window.addEventListener('click', recognize, { once: true })
    } else {
      recognize()
    }
  }

  function adopt(next: Product) {
    flushSync(() => setDraft(draftOf(next)))

    // The keyboard goes down with the pick, while the eyes are on the product,
    // rather than at the next press, when the sheet would drop under the finger.
    if (usesTouch()) {
      nameInput.current?.blur()
    } else if (next.category !== '') {
      quantityInput.current?.select()
    }
  }

  function changeProduct(next: Product, changes: Partial<Draft> = {}) {
    change({
      ...changes,
      product: next,
      expiresOn: next.state === 'fresh' ? undefined : null,
      missing: null,
    })
  }

  function changeState(nextState: string) {
    if (product && nextState !== product.state) {
      const next = inState(product, nextState, ingredients, commonProducts)

      if (next.ingredient) {
        setDraft(draftOf(next))
      } else {
        changeProduct(next, { editing: !product.ingredient })
      }
    }
  }

  function keepQuantityFocus(event: MouseEvent) {
    // A typed quantity nudged with a button keeps its keyboard, hence the sheet, in place.
    // Pressed while naming, the button still blurs the name, which recognizes the product.
    if (document.activeElement === quantityInput.current) {
      event.preventDefault()
    }
  }

  function changeQuantity(by: number) {
    change({ quantity: String(Math.round((Number(quantity) + by) * 1000) / 1000) })
  }

  function isComplete() {
    if (!product) {
      if (name.trim()) {
        adopt(recognizeProduct(name, ingredients, commonProducts))
      }

      return false
    }

    if (product.category === '') {
      change({ missing: 'category' })
      return false
    }

    if (expiresOn === undefined) {
      change({ missing: 'date' })
      return false
    }

    return true
  }

  function remember(page: Page) {
    if (page.flash.error || !product) {
      return
    }

    // SAFETY: The form only lives on the pantry page, where the server sends it back.
    const stored = page.props.ingredients as Ingredient[]
    const added = product.ingredient ?? findIngredient(stored, product.name, product.state)

    if (added) {
      setAdditions([
        {
          ingredientId: added.id,
          quantity: Number(quantity),
          unit: product.unit,
          expiresOn: expiresOn ?? null,
        },
        ...additions,
      ])
    }

    setDraft(EMPTY_DRAFT)
    setAddedName(product.name)
    setTimeout(() => setAddedName(null), 1600)
    nameInput.current?.focus()
  }

  return (
    <>
      <Form
        route="inventory.store"
        options={VISIT_OPTIONS}
        transform={() => ({
          name: product?.name,
          quantity,
          unit: product?.unit,
          category: product?.category,
          state,
          expiresOn,
          expiryKind: product?.expiryKind ?? undefined,
        })}
        onBefore={isComplete}
        onSuccess={remember}
        className="flex flex-col gap-5"
      >
        {({ errors, processing }) => (
          <>
            <div className="flex flex-col gap-3">
              <ProductField
                name={name}
                suggestions={product ? [] : suggestProducts(name, ingredients, commonProducts)}
                error={errors.name}
                inputRef={nameInput}
                onNameChange={(value) => setDraft({ ...EMPTY_DRAFT, name: value })}
                onPick={adopt}
                onBlur={leaveName}
              />

              {product && product.category !== '' && (ingredient || !editing) && (
                <div className="flex items-center gap-2.5">
                  {categoryIcon(product.category)}
                  <p className="min-w-0 flex-1">
                    <span className="font-semibold">
                      {catalog.categories.find(({ value }) => value === product.category)?.label}
                    </span>
                    <span className="block text-muted-foreground">
                      {catalog.states.find(({ value }) => value === state)?.label}
                      {ingredient &&
                        (ingredient.quantity > 0
                          ? `, ${formatAmount(ingredient.quantity)} ${ingredient.unitLabel} en stock`
                          : ', épuisé')}
                    </span>
                  </p>
                  <Button
                    variant="link"
                    aria-expanded={editing}
                    onClick={() => change({ editing: !editing })}
                  >
                    Modifier
                  </Button>
                </div>
              )}

              {product && editing && !ingredient && (
                <Field data-invalid={missing === 'category'}>
                  <FieldLabel htmlFor="new-category">Catégorie</FieldLabel>
                  <CatalogSelect
                    id="new-category"
                    options={catalog.categories}
                    value={product.category}
                    icon={categoryIcon}
                    onValueChange={(category) =>
                      changeProduct({
                        ...product,
                        category,
                        state: defaultState(catalog, category),
                        expiryKind: null,
                      })
                    }
                  />
                  {missing === 'category' && <FieldError>Choisis une catégorie</FieldError>}
                </Field>
              )}

              {product && editing && (
                <Field>
                  <FieldTitle id="new-state">État</FieldTitle>
                  <ToggleGroup
                    variant="outline"
                    spacing={1}
                    aria-labelledby="new-state"
                    value={[state]}
                    onValueChange={(pressed) => pressed[0] && changeState(pressed[0])}
                  >
                    {catalog.states.map(({ value, label }) => (
                      <ToggleGroupItem
                        key={value}
                        value={value}
                        className="rounded-full bg-card px-2 text-xs font-semibold sm:px-3 sm:text-[13px] aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                      >
                        {stateIcon(value)}
                        {label}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </Field>
              )}
            </div>

            <Field data-invalid={Boolean(errors.quantity)}>
              <FieldLabel htmlFor="new-quantity">Quantité</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="new-quantity"
                  ref={quantityInput}
                  type="number"
                  inputMode="decimal"
                  enterKeyHint="done"
                  min={0}
                  step="any"
                  required={product !== null}
                  value={quantity}
                  onFocus={(event) => event.target.select()}
                  onKeyDown={closeKeyboardOnEnter}
                  onChange={(event) => change({ quantity: event.target.value })}
                  aria-invalid={Boolean(errors.quantity)}
                  className="tabular-nums"
                />
                <InputGroupAddon align="inline-end" className="gap-1">
                  {ingredient ? (
                    <span className="px-2">
                      {catalog.units.find(({ value }) => value === ingredient.unit)?.plural}
                    </span>
                  ) : (
                    <CatalogSelect
                      ariaLabel="Unité"
                      options={catalog.units}
                      value={product?.unit ?? 'piece'}
                      onValueChange={(unit) =>
                        product && change({ product: { ...product, unit, quantity: null } })
                      }
                      triggerClassName="border-0 px-2 shadow-none"
                    />
                  )}
                  <InputGroupButton
                    size="icon-sm"
                    aria-label="Diminuer la quantité"
                    disabled={Number(quantity) <= pack}
                    onMouseDown={keepQuantityFocus}
                    onClick={() => changeQuantity(-pack)}
                    className="rounded-full bg-muted"
                  >
                    <MinusIcon />
                  </InputGroupButton>
                  <InputGroupButton
                    size="icon-sm"
                    aria-label="Augmenter la quantité"
                    onMouseDown={keepQuantityFocus}
                    onClick={() => changeQuantity(pack)}
                    className="rounded-full bg-muted"
                  >
                    <PlusIcon />
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {errors.quantity && <FieldError>{errors.quantity}</FieldError>}
            </Field>

            <Field data-invalid={missing === 'date' || Boolean(errors.expiresOn)}>
              <div className="flex h-6 items-center justify-between">
                <FieldTitle>Péremption</FieldTitle>
                {expiresOn && (
                  <ExpiryStamp
                    expiryStatus="ok"
                    expiresOn={expiresOn}
                    daysLeft={daysUntil(expiresOn)}
                  />
                )}
              </div>
              <ExpiryChoice
                key={additions.length}
                label="Péremption"
                state={state}
                expiresOn={expiresOn}
                onChange={(date) => change({ expiresOn: date, missing: null })}
              />
              {missing === 'date' && <FieldError>Choisis une date, ou « Sans date »</FieldError>}
              {errors.expiresOn && <FieldError>{errors.expiresOn}</FieldError>}
            </Field>

            <Button
              type="submit"
              size="lg"
              disabled={processing}
              data-added={addedName && !name ? '' : undefined}
              className="w-full data-added:bg-sage data-added:text-foreground"
            >
              {addedName && !name ? (
                <>
                  <CheckIcon data-icon="inline-start" />
                  <span className="truncate">{addedName} : ajouté</span>
                </>
              ) : (
                <>
                  <PlusIcon data-icon="inline-start" />
                  Ajouter
                </>
              )}
            </Button>
            <span role="status" className="sr-only">
              {addedName && `${addedName} : ajouté`}
            </span>
          </>
        )}
      </Form>
      <AddedList additions={additions} ingredients={ingredients} catalog={catalog} />
    </>
  )
}
