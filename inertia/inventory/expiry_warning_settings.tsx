import { Form, useRouter } from '@adonisjs/inertia/react'
import { type Data } from '@generated/data'
import { Button } from '~/components/ui/button'
import { FieldError } from '~/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group'
import { useHousehold } from '~/households/use_household'

/**
 * The warning days of the household on screen, which only its creator
 * changes: the other members read them.
 */
export function ExpiryWarningSettings({
  warnings,
  isReadOnly,
}: {
  warnings: Data.Inventory.ExpiryWarning[]
  isReadOnly: boolean
}) {
  const household = useHousehold()
  const router = useRouter()
  const isCustomized = warnings.some(
    (warning) => warning.custom.perishable !== null || warning.custom.shelfStable !== null
  )

  // The inputs are uncontrolled: a new key reloads their default values
  // once the saved days come back, after a reset for instance.
  return (
    <Form
      key={warnings
        .map((warning) => `${warning.custom.perishable}:${warning.custom.shelfStable}`)
        .join('|')}
      route="expiry_warnings.update"
      routeParams={{ household: household.id }}
      errorBag="expiryWarnings"
      options={{ preserveScroll: true }}
      className="space-y-6"
    >
      {({ errors, processing }) => (
        <>
          <fieldset
            disabled={isReadOnly}
            className="min-w-0 [--warning-columns:minmax(0,1fr)_5.5rem_5.5rem]"
          >
            <div className="grid gap-x-14 lg:grid-cols-2">
              {['left', 'right'].map((side) => (
                <div
                  key={side}
                  data-side={side}
                  className="grid grid-cols-(--warning-columns) items-end gap-3 pb-1 text-center text-xs font-medium text-muted-foreground data-[side=right]:max-lg:hidden"
                >
                  <span className="sr-only">Catégorie</span>
                  <span className="col-start-2">Se gâte</span>
                  <span>Longue conservation</span>
                </div>
              ))}
            </div>
            <div className="gap-x-14 lg:columns-2">
              {warnings.map((warning, index) => (
                <div
                  key={warning.category}
                  className="grid min-h-12 break-inside-avoid grid-cols-(--warning-columns) items-center gap-3 border-t"
                >
                  <input
                    type="hidden"
                    name={`warnings[${index}][category]`}
                    value={warning.category}
                  />
                  <span className="text-sm font-medium">{warning.categoryLabel}</span>
                  <InputGroup>
                    <InputGroupInput
                      type="number"
                      min={0}
                      max={365}
                      name={`warnings[${index}][perishable]`}
                      defaultValue={warning.custom.perishable ?? ''}
                      placeholder={String(warning.defaults.perishable)}
                      aria-label={`${warning.categoryLabel}, produit qui se gâte, jours avant la date`}
                      aria-invalid={Boolean(errors[`warnings.${index}.perishable`])}
                      className="text-right tabular-nums"
                    />
                    <InputGroupAddon align="inline-end">j</InputGroupAddon>
                  </InputGroup>
                  <InputGroup>
                    <InputGroupInput
                      type="number"
                      min={0}
                      max={365}
                      name={`warnings[${index}][shelfStable]`}
                      defaultValue={warning.custom.shelfStable ?? ''}
                      placeholder={String(warning.defaults.shelfStable)}
                      aria-label={`${warning.categoryLabel}, longue conservation, jours avant la date`}
                      aria-invalid={Boolean(errors[`warnings.${index}.shelfStable`])}
                      className="text-right tabular-nums"
                    />
                    <InputGroupAddon align="inline-end">j</InputGroupAddon>
                  </InputGroup>
                </div>
              ))}
            </div>
          </fieldset>
          {Object.keys(errors).length > 0 && (
            <FieldError>Un délai est un nombre entier de jours, entre 0 et 365.</FieldError>
          )}
          {!isReadOnly && (
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={processing}>
                Enregistrer
              </Button>
              {isCustomized && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={processing}
                  onClick={() =>
                    router.visit(
                      { route: 'expiry_warnings.update', routeParams: { household: household.id } },
                      { preserveScroll: true, data: { warnings: [] } }
                    )
                  }
                >
                  Remettre par défaut
                </Button>
              )}
            </div>
          )}
        </>
      )}
    </Form>
  )
}
