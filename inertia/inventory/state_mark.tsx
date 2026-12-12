import { cn } from 'cn'
import { type ReactNode } from 'react'
import { type Ingredient } from '~/inventory/catalog'

const STATE_DRAWINGS = {
  fresh: (
    <g transform="translate(-.2 -.7)">
      <path
        d="M5.2 25.6C3 14 10.6 4.6 27.6 4.4 28.4 20.4 20 28.6 9 25.4L5.8 29"
        fill="#6f9a4b"
        stroke="#6f9a4b"
        strokeWidth="2.2"
      />
      <path
        d="M9 25C12.4 18.8 16.4 14.6 21.6 11.2"
        fill="none"
        stroke="#fffefb"
        strokeWidth="2.2"
      />
    </g>
  ),
  frozen: (
    <g transform="translate(.1 .3)">
      <g fill="none" stroke="#3f7fd0" strokeWidth="3">
        <path d="M16 3V29M4.7 9.5 27.3 22.5M27.3 9.5 4.7 22.5" />
        <path d="M12.6 5.4 16 8.6 19.4 5.4M12.6 26.6 16 23.4 19.4 26.6" strokeWidth="2.4" />
        <path
          d="M12.6 5.4 16 8.6 19.4 5.4M12.6 26.6 16 23.4 19.4 26.6"
          strokeWidth="2.4"
          transform="rotate(60 16 16)"
        />
        <path
          d="M12.6 5.4 16 8.6 19.4 5.4M12.6 26.6 16 23.4 19.4 26.6"
          strokeWidth="2.4"
          transform="rotate(120 16 16)"
        />
      </g>
    </g>
  ),
  dry: (
    <g transform="translate(0 -.3)">
      <path d="M8 3.6H24A1.4 1.4 0 0 1 25.4 5V8H6.6V5A1.4 1.4 0 0 1 8 3.6Z" fill="#a86d2c" />
      <path
        d="M9 10.6H23C25 12 26.4 13.8 26.4 16.4V25A4 4 0 0 1 22.4 29H9.6A4 4 0 0 1 5.6 25V16.4C5.6 13.8 7 12 9 10.6Z"
        fill="#a86d2c"
      />
      <path d="M10.4 17.4H21.6V23.2H10.4Z" fill="#fffefb" />
    </g>
  ),
} satisfies Record<Ingredient['state'], ReactNode>

interface StateMarkProps {
  state: Ingredient['state']
  className: string
}

/**
 * A single solid colour, so that a state never reads as a category.
 */
export function StateMark({ state, className }: StateMarkProps) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 32 32"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('shrink-0', className)}
    >
      {STATE_DRAWINGS[state]}
    </svg>
  )
}
