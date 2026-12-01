import { type ReactNode } from 'react'
import { type Swatch } from '~/swatch'

export function Point({ swatch, children }: { swatch: Swatch; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[1rem_1fr] items-start gap-3">
      <span
        aria-hidden
        data-swatch={swatch}
        className="magnet mt-[calc((1lh-0.875rem)/2)] size-3.5"
      />
      <span>{children}</span>
    </li>
  )
}
