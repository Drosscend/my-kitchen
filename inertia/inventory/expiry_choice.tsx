import { CalendarIcon } from 'lucide-react'
import { type ComponentProps, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { dateIn } from '~/inventory/expiry'

function durations(state: string) {
  if (state === 'frozen') {
    return [
      { label: '1 mois', value: dateIn({ months: 1 }) },
      { label: '3 mois', value: dateIn({ months: 3 }) },
      { label: '6 mois', value: dateIn({ months: 6 }) },
    ]
  }

  if (state === 'dry') {
    return [
      { label: '6 mois', value: dateIn({ months: 6 }) },
      { label: '1 an', value: dateIn({ years: 1 }) },
      { label: '2 ans', value: dateIn({ years: 2 }) },
    ]
  }

  return [
    { label: '3 jours', value: dateIn({ days: 3 }) },
    { label: '1 semaine', value: dateIn({ weeks: 1 }) },
    { label: '2 semaines', value: dateIn({ weeks: 2 }) },
  ]
}

function Chip(props: ComponentProps<typeof Button>) {
  return (
    <Button
      variant="outline"
      size="lg"
      className="rounded-full border-input bg-card font-semibold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
      {...props}
    />
  )
}

interface ExpiryChoiceProps {
  label: string
  state: string
  /**
   * Undefined until chosen, null for no date.
   */
  expiresOn: string | null | undefined
  onChange: (expiresOn: string | null) => void
}

export function ExpiryChoice({ label, state, expiresOn, onChange }: ExpiryChoiceProps) {
  const [picking, setPicking] = useState(false)
  const dateInput = useRef<HTMLInputElement>(null)
  const options = durations(state)

  function choose(value: string | null) {
    setPicking(false)
    onChange(value)
  }

  function pickDate() {
    flushSync(() => setPicking(true))
    dateInput.current?.showPicker()
  }

  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <div className="grid grid-cols-3 gap-2">
        {options.map((option) => (
          <Chip
            key={option.label}
            aria-pressed={expiresOn === option.value}
            onClick={() => choose(option.value)}
          >
            {option.label}
          </Chip>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Chip
          aria-pressed={Boolean(expiresOn) && options.every(({ value }) => value !== expiresOn)}
          onClick={pickDate}
        >
          <CalendarIcon data-icon="inline-start" />
          Choisir une date
        </Chip>
        <Chip aria-pressed={expiresOn === null} onClick={() => choose(null)}>
          Sans date
        </Chip>
      </div>
      {picking && (
        <Input
          ref={dateInput}
          type="date"
          aria-label="Date exacte"
          defaultValue={expiresOn ?? ''}
          onChange={(event) => {
            // A year typed on a keyboard goes through 0002, 0020 and 0202.
            if (event.target.value > '2000') {
              onChange(event.target.value)
            }
          }}
        />
      )}
    </div>
  )
}
