import { Link, useRouter } from '@adonisjs/inertia/react'
import { usePage } from '@inertiajs/react'
import { cn } from 'cn'
import {
  BookOpenIcon,
  CircleUserRoundIcon,
  type LucideIcon,
  ShelvingUnitIcon,
  ShoppingBasketIcon,
} from 'lucide-react'
import { type ReactElement, useEffect } from 'react'
import { toast } from 'sonner'
import { client } from '~/client'
import { Button } from '~/components/ui/button'
import { Toaster } from '~/components/ui/sonner'
import { HouseholdSwitcher } from '~/households/household_switcher'
import { type Swatch } from '~/swatch'
import { trackEvent } from '~/track_event'

const SECTIONS: {
  section: 'inventory' | 'shopping' | 'recipes' | 'account'
  label: string
  icon: LucideIcon
  swatch: Swatch
}[] = [
  {
    section: 'inventory',
    label: 'Inventaire',
    icon: ShelvingUnitIcon,
    swatch: 'mustard',
  },
  {
    section: 'shopping',
    label: 'Courses',
    icon: ShoppingBasketIcon,
    swatch: 'cornflower',
  },
  {
    section: 'recipes',
    label: 'Recettes',
    icon: BookOpenIcon,
    swatch: 'tomato',
  },
  {
    section: 'account',
    label: 'Compte',
    icon: CircleUserRoundIcon,
    swatch: 'sage',
  },
]

/**
 * A section of the kitchen opens in the household on screen, else in the
 * one the device remembers.
 */
function sectionUrl(section: (typeof SECTIONS)[number]['section'], household?: { id: string }) {
  if (section === 'account') {
    return client.urlFor('account.show')
  }

  return household
    ? client.urlFor(`${section}.index`, { household: household.id })
    : client.urlFor('households.section', { section })
}

/**
 * The page of a household belongs with the account, which lists them.
 */
function isCurrentSection(
  section: (typeof SECTIONS)[number]['section'],
  url: string,
  household?: { id: string }
) {
  return (
    url.startsWith(sectionUrl(section, household)) ||
    (section === 'account' &&
      household !== undefined &&
      url.split('?')[0] === client.urlFor('households.show', { household: household.id }))
  )
}

export default function Layout({ children }: { children: ReactElement }) {
  const { url, flash, props } = usePage()
  const router = useRouter()
  const { household } = props
  const hasSwitcher = (props.households?.length ?? 0) > 1
  const isOnShoppingList = url.startsWith(sectionUrl('shopping', household))

  useEffect(() => {
    toast.dismiss()
  }, [url])

  useEffect(() => {
    if (flash.error) {
      toast.error(flash.error)
    }

    if (flash.success) {
      toast.success(flash.success)
    }

    if (flash.listed && household && !isOnShoppingList) {
      const { id, name, isAdded } = flash.listed
      toast.success(`${name} : ${isAdded ? 'ajouté aux courses' : 'déjà dans les courses'}`, {
        duration: 6000,
        action: isAdded && {
          label: 'Annuler',
          onClick: () =>
            router.delete(
              { route: 'shopping.destroy', routeParams: { household: household.id, id } },
              { preserveScroll: true, preserveState: true }
            ),
        },
      })
    }

    if (flash.unlisted && household && isOnShoppingList) {
      const removed = flash.unlisted
      toast(`${removed.name} : retiré des courses`, {
        duration: 6000,
        action: {
          label: 'Annuler',
          onClick: () =>
            router.visit(
              { route: 'shopping.restore', routeParams: { household: household.id } },
              { data: removed, preserveScroll: true, preserveState: true }
            ),
        },
      })
    }

    if (flash.event) {
      trackEvent(flash.event.name, flash.event.data)
    }
  }, [flash, household, isOnShoppingList, router])

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b bg-card pt-[env(safe-area-inset-top)]">
        <div className="page-width flex h-14 items-center justify-between gap-3 sm:gap-6 md:h-15">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              route="home"
              className="flex shrink-0 items-center gap-2.5 text-lg font-extrabold tracking-tight font-stretch-[88%]"
            >
              <img src="/logo.svg" alt="" className="size-8" />
              <span
                className="max-sm:data-switcher:sr-only"
                data-switcher={hasSwitcher ? '' : undefined}
              >
                Mon Garde-Manger
              </span>
            </Link>
            <HouseholdSwitcher />
          </div>

          {props.user ? (
            <nav aria-label="Navigation" className="hidden gap-1 self-end md:flex">
              {SECTIONS.map(({ section, label, swatch }) => {
                const href = sectionUrl(section, household)
                const isCurrent = isCurrentSection(section, url, household)

                return (
                  <Link
                    key={section}
                    href={href}
                    aria-current={isCurrent ? 'page' : undefined}
                    data-swatch={swatch}
                    className={cn(
                      'relative -mb-px flex h-10.5 items-center rounded-t-lg px-4.5 text-sm font-semibold text-muted-foreground transition-colors before:absolute before:inset-x-2 before:top-0 before:h-1 before:rounded-b-sm before:bg-(--swatch) hover:text-foreground',
                      isCurrent &&
                        'bg-(--swatch) text-foreground shadow-[inset_0_-1px_0_rgb(41_35_30/0.15)] before:hidden'
                    )}
                  >
                    {label}
                  </Link>
                )
              })}
            </nav>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                nativeButton={false}
                className="max-sm:hidden"
                render={<Link route="session.create" />}
              >
                Se connecter
              </Button>
              <Button
                nativeButton={false}
                render={<Link route="new_account.create" />}
                onClick={() => trackEvent('signup-click', { location: 'header' })}
              >
                Créer un compte
              </Button>
            </div>
          )}
        </div>
      </header>

      <div className="flex flex-1 flex-col">{children}</div>

      {/* Signed-in phones keep the footer clear of the fixed tab bar. */}
      <footer
        data-tabs={props.user ? '' : undefined}
        className="border-t py-5 data-tabs:max-md:pb-[calc(5.25rem+env(safe-area-inset-bottom))]"
      >
        <div className="page-width flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>
            © {props.today.slice(0, 4)}{' '}
            <a href="https://kevin-dev.com" className="hover:text-foreground hover:underline">
              Kévin Véronési
            </a>
          </span>
          <Link route="legal.show" className="hover:text-foreground hover:underline">
            Mentions légales
          </Link>
          <Link
            href={`${client.urlFor('legal.show')}#conditions`}
            className="hover:text-foreground hover:underline"
          >
            Conditions d'utilisation
          </Link>
          <Link
            href={`${client.urlFor('legal.show')}#confidentialite`}
            className="hover:text-foreground hover:underline"
          >
            Données personnelles
          </Link>
          {!props.user && (
            <>
              <Link route="features.recipes" className="hover:text-foreground hover:underline">
                Application de recettes
              </Link>
              <Link route="features.expiry" className="hover:text-foreground hover:underline">
                Dates de péremption
              </Link>
              <Link route="features.shopping" className="hover:text-foreground hover:underline">
                Liste de courses
              </Link>
              <Link route="features.assistant" className="hover:text-foreground hover:underline">
                Assistant IA
              </Link>
            </>
          )}
        </div>
      </footer>

      {props.user && (
        <nav
          aria-label="Navigation"
          className="fixed inset-x-0 bottom-0 isolate z-40 grid grid-cols-4 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          {SECTIONS.map(({ section, label, icon: Icon, swatch }) => {
            const href = sectionUrl(section, household)
            const isCurrent = isCurrentSection(section, url, household)

            return (
              <Link
                key={section}
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                data-swatch={swatch}
                className={cn(
                  'relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold text-muted-foreground before:absolute before:top-0 before:left-1/2 before:h-1 before:w-8 before:-translate-x-1/2 before:rounded-b-sm before:bg-(--swatch)',
                  isCurrent &&
                    'text-foreground before:hidden after:absolute after:inset-x-3 after:-top-2 after:bottom-1.5 after:-z-10 after:rounded-t-xl after:rounded-b-md after:bg-(--swatch) after:shadow-[0_-2px_6px_-3px_rgb(41_35_30/0.3)]'
                )}
              >
                <Icon className="size-5" strokeWidth={isCurrent ? 2.25 : 1.75} />
                {label}
              </Link>
            )
          })}
        </nav>
      )}

      <Toaster position="top-center" />
    </div>
  )
}
