import { Form } from '@adonisjs/inertia/react'
import { usePage } from '@inertiajs/react'
import { useState } from 'react'
import { daysUntil } from '#utils/dates'
import { plural } from '#utils/text'
import { Button } from '~/components/ui/button'
import { FieldError } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { useHousehold } from '~/households/use_household'
import { defaultState, type Catalog } from '~/inventory/catalog'
import { CatalogSelect } from '~/inventory/catalog_select'
import { ExpiryChoice } from '~/inventory/expiry_choice'
import { ExpiryStamp } from '~/inventory/expiry_stamp'
import { categoryIcon } from '~/inventory/option_icons'
import { CheckRow } from '~/shopping/check_row'
import { purchaseLabel } from '~/shopping/purchase_label'
import { type ShoppingItem } from '~/shopping/types'

interface Purchase {
  item: ShoppingItem
  kept: boolean
  quantity: string
  unit: string
  category: string
  /**
   * Undefined until chosen, null for no date.
   */
  expiresOn: string | null | undefined
}

interface PurchaseRowProps {
  purchase: Purchase
  state: string
  undated: boolean
  open: boolean
  invalid: boolean
  catalog: Catalog
  onChange: (changes: Partial<Purchase>) => void
  onToggle: () => void
}

function PurchaseRow({
  purchase,
  state,
  undated,
  open,
  invalid,
  catalog,
  onChange,
  onToggle,
}: PurchaseRowProps) {
  const { item, kept, quantity, unit, category, expiresOn } = purchase
  const { today } = usePage().props
  const [isEditing, setEditing] = useState(false)

  return (
    <li
      ref={invalid ? (row) => row?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) : null}
      data-open={open ? '' : undefined}
      className="flex flex-col gap-2 py-1.5 data-open:pb-3.5"
    >
      <div className="flex min-h-10 items-center gap-1.5">
        <CheckRow
          label={item.name}
          checked={kept}
          onCheckedChange={(checked) => onChange({ kept: checked })}
        />
        {kept && (
          <>
            <Button
              variant="ghost"
              aria-expanded={open}
              aria-label={`Péremption : ${item.name}`}
              onClick={onToggle}
              className="px-1.5 font-normal"
            >
              {undated ? (
                <span className="rounded-sm border-[1.5px] border-dashed border-warning px-1.75 py-0.5 text-xs font-bold text-warning-foreground font-stretch-75%">
                  À dater
                </span>
              ) : (
                <ExpiryStamp
                  expiryStatus="ok"
                  expiresOn={expiresOn ?? null}
                  daysLeft={expiresOn ? daysUntil(expiresOn, today) : null}
                />
              )}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              aria-expanded={isEditing}
              aria-label={`Modifier ${item.name}`}
              onClick={() => setEditing(!isEditing)}
              className="rounded-full bg-muted px-3 text-muted-foreground tabular-nums hover:text-foreground"
            >
              {purchaseLabel(Number(quantity), unit, catalog)}
            </Button>
          </>
        )}
      </div>
      {kept && isEditing && (
        <div className="grid grid-cols-[4.5rem_6.5rem_minmax(0,1fr)] gap-2">
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            aria-label="Quantité"
            value={quantity}
            onChange={(event) => onChange({ quantity: event.target.value })}
            className="tabular-nums"
          />
          {item.ingredientId === null && (
            <>
              <CatalogSelect
                ariaLabel="Unité"
                options={catalog.units}
                value={unit}
                onValueChange={(value) => onChange({ unit: value })}
              />
              <CatalogSelect
                ariaLabel="Catégorie"
                options={catalog.categories}
                value={category}
                icon={categoryIcon}
                onValueChange={(value) => onChange({ category: value })}
              />
            </>
          )}
        </div>
      )}
      {open && (
        <ExpiryChoice
          label={`Péremption : ${item.name}`}
          state={state}
          expiresOn={expiresOn}
          onChange={(date) => onChange({ expiresOn: date })}
        />
      )}
      {invalid && <FieldError>Choisis une date, ou « Sans date »</FieldError>}
    </li>
  )
}

interface StorePurchasesFormProps {
  items: ShoppingItem[]
  catalog: Catalog
  onDone: () => void
}

/**
 * One fresh product at a time asks for its date, and choosing it opens the
 * next one. What is unticked leaves the list without reaching the pantry.
 */
export function StorePurchasesForm({ items, catalog, onDone }: StorePurchasesFormProps) {
  const household = useHousehold()
  const [purchases, setPurchases] = useState<Purchase[]>(() =>
    items
      .toSorted((a, b) => Number(b.state === 'fresh') - Number(a.state === 'fresh'))
      .map((item) => ({
        item,
        kept: !item.isHousehold,
        quantity: String(item.quantity),
        unit: item.unit,
        category: item.category,
        expiresOn: undefined,
      }))
  )
  const [openId, setOpenId] = useState(() => purchases.find(isUndated)?.item.id ?? null)
  const [submitted, setSubmitted] = useState(false)
  const kept = purchases.filter((purchase) => purchase.kept)

  function stateOf({ item, category }: Purchase) {
    return category === item.category ? item.state : defaultState(catalog, category)
  }

  function isUndated(purchase: Purchase) {
    return purchase.kept && stateOf(purchase) === 'fresh' && purchase.expiresOn === undefined
  }

  function change(id: string, changes: Partial<Purchase>) {
    const next = purchases.map((purchase) =>
      purchase.item.id === id ? { ...purchase, ...changes } : purchase
    )
    setPurchases(next)

    if ('expiresOn' in changes || 'kept' in changes) {
      setOpenId(next.find(isUndated)?.item.id ?? null)
      setSubmitted(false)
    }
  }

  function askForDate() {
    const undated = kept.find(isUndated)

    if (undated) {
      setOpenId(undated.item.id)
      setSubmitted(true)
    }

    return !undated
  }

  return (
    <Form
      route="shopping.purchases.store"
      routeParams={{ household: household.id }}
      options={{ preserveScroll: true, preserveState: true }}
      transform={() => ({
        purchases: kept.map(({ item, quantity, unit, category, expiresOn }) => ({
          id: item.id,
          quantity: Number(quantity) || item.quantity,
          unit,
          category,
          expiresOn,
        })),
        discarded: purchases.filter((purchase) => !purchase.kept).map(({ item }) => item.id),
      })}
      onBefore={askForDate}
      onSuccess={onDone}
      className="contents"
    >
      {({ processing }) => (
        <>
          <ul
            onKeyDown={(event) => {
              // Enter confirms a field, it does not store the basket.
              if (event.key === 'Enter' && event.target instanceof HTMLInputElement) {
                event.preventDefault()
              }
            }}
            className="-my-3 divide-y divide-dashed"
          >
            {purchases.map((purchase) => (
              <PurchaseRow
                key={purchase.item.id}
                purchase={purchase}
                state={stateOf(purchase)}
                undated={isUndated(purchase)}
                open={purchase.kept && openId === purchase.item.id}
                invalid={submitted && openId === purchase.item.id && isUndated(purchase)}
                catalog={catalog}
                onChange={(changes) => change(purchase.item.id, changes)}
                onToggle={() => setOpenId(openId === purchase.item.id ? null : purchase.item.id)}
              />
            ))}
          </ul>
          <Button type="submit" disabled={processing} className="h-11 text-[15px]">
            {kept.length > 0 ? `Ranger ${plural(kept.length, 'produit')}` : 'Retirer de la liste'}
          </Button>
        </>
      )}
    </Form>
  )
}
