import { cn } from 'cn'
import { type LucideIcon } from 'lucide-react'
import { type Swatch } from '~/swatch'

interface IconMarkProps {
  icon: LucideIcon
  swatch: Swatch
  size: 'xs' | 'sm' | 'md'
  className?: string
}

/**
 * A line icon over an offset dot of magnet colour.
 */
export function IconMark({ icon: Icon, swatch, size, className }: IconMarkProps) {
  return (
    <span
      aria-hidden
      data-size={size}
      data-swatch={swatch}
      className={cn(
        'group/mark relative grid shrink-0 place-items-center data-[size=md]:size-9 data-[size=sm]:size-7 data-[size=xs]:size-6',
        className
      )}
    >
      <span className="absolute inset-1 translate-x-0.5 translate-y-0.5 rounded-full bg-(--swatch) opacity-80 group-data-[size=xs]/mark:inset-0.5" />
      <Icon
        className="relative group-data-[size=md]/mark:size-6 group-data-[size=sm]/mark:size-4.5 group-data-[size=xs]/mark:size-4"
        strokeWidth={1.75}
      />
    </span>
  )
}
