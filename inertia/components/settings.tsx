import { type ReactNode } from 'react'

/**
 * A titled card of a settings page, such as the account or a household,
 * linked from its table of contents by its id.
 */
export function SettingsGroup({
  id,
  title,
  destructive,
  children,
}: {
  id: string
  title: string
  destructive?: boolean
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-6 space-y-4">
      <h2 id={`${id}-title`} className="text-lg">
        {title}
      </h2>
      <div
        data-destructive={destructive}
        className="rounded-xl border bg-card px-5 sm:px-6 data-destructive:border-destructive/40"
      >
        {children}
      </div>
    </section>
  )
}

export function SettingsSection({
  title,
  description,
  children,
}: {
  title?: string
  description?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="space-y-5 border-t py-5 first:border-t-0 sm:py-6">
      {(title || description) && (
        <div className="space-y-1.5">
          {title && <h3 className="font-semibold">{title}</h3>}
          {description && <div className="text-sm text-muted-foreground">{description}</div>}
        </div>
      )}
      {children}
    </div>
  )
}

/**
 * The table of contents beside the cards, on wide screens.
 */
export function SettingsContents({ entries }: { entries: [id: string, title: string][] }) {
  return (
    <nav aria-label="Sommaire" className="hidden lg:block">
      <ul className="sticky top-6 space-y-1 border-l text-sm">
        {entries.map(([id, title]) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className="-ml-px block border-l border-transparent py-1 pl-4 text-muted-foreground hover:border-foreground hover:text-foreground"
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
