import { Form, useRouter } from '@adonisjs/inertia/react'
import { useState } from 'react'
import { plural } from '#utils/text'
import { type Data } from '@generated/data'
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet'
import { SettingsRow } from '~/components/settings'
import { Button } from '~/components/ui/button'
import { DialogClose, DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog'
import { FieldError } from '~/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group'
import { useHousehold } from '~/households/use_household'

/**
 * The warning days of the household on screen, opened from their line of
 * its page: only its creator changes them, the other members read them.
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
  const [isOpen, setOpen] = useState(false)
  const customizedCount = warnings.filter(
    (warning) => warning.custom.perishable !== null || warning.custom.shelfStable !== null
  ).length

  return (
    <SettingsRow
      label="Délais avant la date"
      value={
        customizedCount > 0
          ? `Personnalisés pour ${plural(customizedCount, 'catégorie')}`
          : `Par défaut pour les ${warnings.length} catégories`
      }
    >
      <DialogSheet open={isOpen} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant="outline" />}>
          {isReadOnly ? 'Voir' : 'Modifier'}
        </DialogTrigger>
        <DialogSheetContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold">Délais avant la date</DialogTitle>
          </DialogHeader>
          <Form
            route="expiry_warnings.update"
            routeParams={{ household: household.id }}
            errorBag="expiryWarnings"
            options={{ preserveScroll: true }}
            onSuccess={() => setOpen(false)}
            className="flex flex-col gap-4"
          >
            {({ errors, processing }) => (
              <>
                <fieldset
                  disabled={isReadOnly}
                  className="min-w-0 [--warning-columns:minmax(0,1fr)_5rem_5rem]"
                >
                  <legend className="sr-only">Jours avant la date, par catégorie</legend>
                  <div className="sticky -top-6 z-10 grid gap-x-12 bg-popover max-sm:-top-3 lg:grid-cols-2">
                    {['left', 'right'].map((side) => (
                      <div
                        key={side}
                        data-side={side}
                        className="grid grid-cols-(--warning-columns) items-end gap-3 pt-1 pb-2 text-center text-xs font-semibold text-muted-foreground data-[side=right]:max-lg:hidden"
                      >
                        <span className="sr-only">Catégorie</span>
                        <span className="col-start-2">Se gâte vite</span>
                        <span>Se garde</span>
                      </div>
                    ))}
                  </div>
                  <div className="gap-x-12 lg:columns-2">
                    {warnings.map((warning, index) => {
                      const perishableError = errors[`warnings.${index}.perishable`]
                      const shelfStableError = errors[`warnings.${index}.shelfStable`]

                      return (
                        <div
                          key={warning.category}
                          className="grid min-h-12 break-inside-avoid grid-cols-(--warning-columns) items-center gap-3 border-t border-dashed"
                        >
                          <input
                            type="hidden"
                            name={`warnings[${index}][category]`}
                            value={warning.category}
                          />
                          <span className="text-sm font-medium">{warning.categoryLabel}</span>
                          <InputGroup
                            data-custom={warning.custom.perishable !== null ? '' : undefined}
                            className="data-custom:bg-note-soon"
                          >
                            <InputGroupInput
                              type="number"
                              inputMode="numeric"
                              min={0}
                              max={365}
                              name={`warnings[${index}][perishable]`}
                              defaultValue={warning.custom.perishable ?? ''}
                              placeholder={String(warning.defaults.perishable)}
                              aria-label={`${warning.categoryLabel}, se gâte vite, jours avant la date`}
                              aria-invalid={Boolean(perishableError)}
                              aria-describedby={
                                perishableError ? 'expiry-warnings-error' : undefined
                              }
                              className="text-right tabular-nums"
                            />
                            <InputGroupAddon align="inline-end">j</InputGroupAddon>
                          </InputGroup>
                          <InputGroup
                            data-custom={warning.custom.shelfStable !== null ? '' : undefined}
                            className="data-custom:bg-note-soon"
                          >
                            <InputGroupInput
                              type="number"
                              inputMode="numeric"
                              min={0}
                              max={365}
                              name={`warnings[${index}][shelfStable]`}
                              defaultValue={warning.custom.shelfStable ?? ''}
                              placeholder={String(warning.defaults.shelfStable)}
                              aria-label={`${warning.categoryLabel}, se garde, jours avant la date`}
                              aria-invalid={Boolean(shelfStableError)}
                              aria-describedby={
                                shelfStableError ? 'expiry-warnings-error' : undefined
                              }
                              className="text-right tabular-nums"
                            />
                            <InputGroupAddon align="inline-end">j</InputGroupAddon>
                          </InputGroup>
                        </div>
                      )
                    })}
                  </div>
                </fieldset>
                {Object.keys(errors).length > 0 && (
                  <FieldError id="expiry-warnings-error">
                    Un délai est un nombre entier de jours, entre 0 et 365.
                  </FieldError>
                )}
                {!isReadOnly && (
                  <div className="sticky -bottom-6 flex flex-wrap justify-end gap-2 border-t bg-popover py-3 max-sm:bottom-[calc(-1.5rem-env(safe-area-inset-bottom))] max-sm:pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
                    {customizedCount > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={processing}
                        className="mr-auto"
                        onClick={() =>
                          router.visit(
                            {
                              route: 'expiry_warnings.update',
                              routeParams: { household: household.id },
                            },
                            {
                              preserveScroll: true,
                              data: { warnings: [] },
                              onSuccess: () => setOpen(false),
                            }
                          )
                        }
                      >
                        Remettre par défaut
                      </Button>
                    )}
                    <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
                    <Button type="submit" disabled={processing}>
                      Enregistrer
                    </Button>
                  </div>
                )}
              </>
            )}
          </Form>
        </DialogSheetContent>
      </DialogSheet>
    </SettingsRow>
  )
}
