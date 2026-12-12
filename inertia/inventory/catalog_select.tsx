import { type ReactNode } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'

interface CatalogSelectProps<T extends string> {
  options: { value: T; label: string }[]
  value: T
  onValueChange: (value: T) => void
  id?: string
  ariaLabel?: string
  name?: string
  allLabel?: string
  icon?: (value: T) => ReactNode
  triggerClassName?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function CatalogSelect<T extends string>({
  options,
  value,
  onValueChange,
  id,
  ariaLabel,
  name,
  allLabel,
  icon,
  triggerClassName,
  open,
  onOpenChange,
}: CatalogSelectProps<T>) {
  const label =
    value === 'all'
      ? allLabel
      : (options.find((option) => option.value === value)?.label ?? 'Choisir')

  return (
    <Select
      name={name}
      value={value}
      onValueChange={(next) => next !== null && onValueChange(next)}
      open={open}
      onOpenChange={onOpenChange}
    >
      <SelectTrigger id={id} aria-label={ariaLabel} className={triggerClassName ?? 'w-full'}>
        <SelectValue>
          {icon?.(value)}
          {label}
        </SelectValue>
      </SelectTrigger>
      <SelectContent
        align="start"
        className="w-max min-w-(--anchor-width) rounded-lg shadow-[0_12px_24px_-12px_rgb(74_55_40/0.45)] ring-input"
      >
        {allLabel && (
          <SelectItem value="all">
            {icon && <span className="w-6 shrink-0" />}
            {allLabel}
          </SelectItem>
        )}
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {icon && <span className="flex w-6 shrink-0 justify-center">{icon(option.value)}</span>}
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
