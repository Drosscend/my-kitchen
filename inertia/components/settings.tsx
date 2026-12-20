import { Link } from '@adonisjs/inertia/react'
import { ChevronRightIcon } from 'lucide-react'
import { type ComponentProps, type ReactNode } from 'react'
import { Field, FieldError, FieldLabel } from '~/components/ui/field'
import { Input } from '~/components/ui/input'

/**
 * A titled block of a settings page, such as the account or a household,
 * reachable from a link by its id.
 */
export function SettingsSection({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="flex min-w-0 scroll-mt-6 flex-col gap-3.5"
    >
      <h2 id={`${id}-title`} className="text-xl leading-tight">
        {title}
      </h2>
      {children}
    </section>
  )
}

export function SettingsCard({
  destructive,
  children,
}: {
  destructive?: boolean
  children: ReactNode
}) {
  return (
    <div
      data-destructive={destructive}
      className="min-w-0 divide-y rounded-[14px] border bg-card data-destructive:border-destructive/35"
    >
      {children}
    </div>
  )
}

/**
 * A line of a card: what it is, its current value, and the action that
 * changes it.
 */
export function SettingsRow({
  label,
  value,
  children,
}: {
  label: ReactNode
  value?: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2.5 px-4.5 py-3 sm:px-6">
      <div className="min-w-0 flex-[1_1_10rem]">
        <div className="text-[15px] leading-snug font-semibold">{label}</div>
        {value && <div className="text-sm wrap-anywhere text-muted-foreground">{value}</div>}
      </div>
      {children}
    </div>
  )
}

/**
 * A line leading to the setting another page holds.
 */
export function SettingsLinkRow({
  href,
  label,
  value,
}: {
  href: string
  label: string
  value: string
}) {
  return (
    <Link
      href={href}
      className="flex min-h-16 items-center gap-4 px-4.5 py-3 first:rounded-t-[inherit] last:rounded-b-[inherit] hover:bg-muted sm:px-6"
    >
      <div className="min-w-0 flex-1">
        <div className="text-[15px] leading-snug font-semibold">{label}</div>
        <div className="text-sm text-muted-foreground">{value}</div>
      </div>
      <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  )
}

/**
 * A labelled input of a settings form, with the error the server sent
 * back for it.
 */
export function SettingsInput({
  id,
  label,
  error,
  ...props
}: ComponentProps<typeof Input> & { id: string; label: string; error?: string }) {
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </Field>
  )
}
