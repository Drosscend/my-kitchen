import { useRouter } from '@adonisjs/inertia/react'
import { CalendarIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '~/components/ui/button'
import { FieldError } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { defaultState, type Catalog } from '~/inventory/catalog'
import { CatalogSelect } from '~/inventory/catalog_select'
import { ExpiryStamp } from '~/inventory/expiry_stamp'
import { categoryIcon } from '~/inventory/option_icons'
import { plural } from '~/plural'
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

/**
 * The same day on the calendar, whatever the time zone.
 */
function inDays(days: number) {
  const now = new Date()
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + days))
    .toISOString()
    .slice(0, 10)
}

function daysUntil(date: string) {
  return (Date.parse(date) - Date.parse(inDays(0))) / 86_400_000
}

interface PurchaseRowProps {
  purchase: Purchase
  undated: boolean
  open: boolean
  invalid: boolean
  catalog: Catalog
  onChange: (changes: Partial<Purchase>) => void
  onToggle: () => void
}

function PurchaseRow({
  purchase,
  undated,
  open,
  invalid,
  catalog,
  onChange,
  onToggle,
}: PurchaseRowProps) {
  const { item, kept, quantity, unit, category, expiresOn } = purchase
  const [editing, setEditing] = useState(false)
  const [picking, setPicking] = useState(false)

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
                  daysLeft={expiresOn ? daysUntil(expiresOn) : null}
                />
              )}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              aria-expanded={editing}
              aria-label={`Modifier ${item.name}`}
              onClick={() => setEditing(!editing)}
              className="rounded-full bg-muted px-3 text-muted-foreground tabular-nums hover:text-foreground"
            >
              {purchaseLabel(Number(quantity), unit, catalog)}
            </Button>
          </>
        )}
      </div>
      {kept && editing && (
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
        <div role="group" aria-label={`Péremption : ${item.name}`} className="flex gap-1">
          {[
            { label: '3 jours', value: inDays(3) },
            { label: '1 semaine', value: inDays(7) },
            { label: '2 semaines', value: inDays(14) },
          ].map(({ label, value }) => (
            <Button
              key={label}
              variant="outline"
              size="lg"
              aria-pressed={expiresOn === value}
              onClick={() => onChange({ expiresOn: value })}
              className="flex-auto rounded-full border-input bg-card px-1.5 text-xs font-semibold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground sm:px-3 sm:text-[13px]"
            >
              {label}
            </Button>
          ))}
          <Button
            variant="outline"
            size="lg"
            aria-label="Date exacte"
            aria-expanded={picking}
            onClick={() => setPicking(!picking)}
            className="flex-auto rounded-full border-input bg-card px-1.5 sm:px-3"
          >
            <CalendarIcon />
          </Button>
          <Button
            variant="outline"
            size="lg"
            aria-pressed={expiresOn === null}
            onClick={() => onChange({ expiresOn: null })}
            className="flex-auto rounded-full border-input bg-card px-1.5 text-xs font-semibold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground sm:px-3 sm:text-[13px]"
          >
            Sans date
          </Button>
        </div>
      )}
      {open && picking && (
        <Input
          type="date"
          aria-label="Date exacte"
          defaultValue={expiresOn ?? ''}
          onChange={(event) => {
            // A year typed on a keyboard goes through 0002, 0020 and 0202.
            if (event.target.value > '2000') {
              onChange({ expiresOn: event.target.value })
            }
          }}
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
  const router = useRouter()
  const [purchases, setPurchases] = useState<Purchase[]>(() =>
    items
      .toSorted((a, b) => Number(b.state === 'fresh') - Number(a.state === 'fresh'))
      .map((item) => ({
        item,
        kept: !item.household,
        quantity: String(item.quantity),
        unit: item.unit,
        category: item.category,
        expiresOn: undefined,
      }))
  )
  const [openId, setOpenId] = useState(() => purchases.find(isUndated)?.item.id ?? null)
  const [submitted, setSubmitted] = useState(false)
  const [storing, setStoring] = useState(false)
  const kept = purchases.filter((purchase) => purchase.kept)

  function isUndated({ item, kept, category, expiresOn }: Purchase) {
    const state = category === item.category ? item.state : defaultState(catalog, category)
    return kept && state === 'fresh' && expiresOn === undefined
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

  function store() {
    const undated = kept.find(isUndated)

    if (undated) {
      setOpenId(undated.item.id)
      setSubmitted(true)
      return
    }

    router.visit(
      { route: 'shopping.purchases.store' },
      {
        preserveScroll: true,
        preserveState: true,
        data: {
          purchases: kept.map(({ item, quantity, unit, category, expiresOn }) => ({
            id: item.id,
            quantity: Number(quantity) || item.quantity,
            unit,
            category,
            expiresOn,
          })),
          discarded: purchases
            .filter((purchase) => !purchase.kept)
            .map((purchase) => purchase.item.id),
        },
        onStart: () => setStoring(true),
        onFinish: () => setStoring(false),
        onSuccess: onDone,
      }
    )
  }

  return (
    <>
      <ul className="-my-3 divide-y divide-dashed">
        {purchases.map((purchase) => (
          <PurchaseRow
            key={purchase.item.id}
            purchase={purchase}
            undated={isUndated(purchase)}
            open={purchase.kept && openId === purchase.item.id}
            invalid={submitted && openId === purchase.item.id && isUndated(purchase)}
            catalog={catalog}
            onChange={(changes) => change(purchase.item.id, changes)}
            onToggle={() => setOpenId(openId === purchase.item.id ? null : purchase.item.id)}
          />
        ))}
      </ul>
      <Button onClick={store} disabled={storing} className="h-11 text-[15px]">
        {kept.length > 0 ? `Ranger ${plural(kept.length, 'produit')}` : 'Retirer de la liste'}
      </Button>
    </>
  )
}
