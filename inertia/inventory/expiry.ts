import {
  add,
  differenceInCalendarDays,
  formatISO,
  parseISO,
  subDays,
  type Duration,
} from '#utils/dates'
import { type Batch } from '~/inventory/catalog'

const dateFormat = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})
const dateWithYearFormat = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

/**
 * The year shows only outside the current one. The current year comes
 * from the server's `daysLeft`, not from the browser clock.
 */
function formatExpiryDate(expiresOn: string, daysLeft: number) {
  const date = new Date(`${expiresOn}T12:00:00Z`)
  const today = subDays(date, daysLeft)
  const format = date.getUTCFullYear() === today.getUTCFullYear() ? dateFormat : dateWithYearFormat
  return format.format(date)
}

export function dateIn(duration: Duration, now = new Date()) {
  return formatISO(add(now, duration), { representation: 'date' })
}

export function daysUntil(date: string) {
  return differenceInCalendarDays(parseISO(date), new Date())
}

/**
 * What a row says about its most urgent batch.
 */
export function expiryLabel({
  expiryStatus,
  expiresOn,
  daysLeft,
}: Pick<Batch, 'expiryStatus' | 'expiresOn' | 'daysLeft'>) {
  if (expiresOn === null || daysLeft === null) {
    return 'Sans date'
  }

  switch (expiryStatus) {
    case 'expired':
      return 'Périmé'
    case 'check':
      return 'À vérifier'
    case 'soon':
      return daysLeft === 0 ? "Aujourd'hui" : daysLeft === 1 ? 'Demain' : `Dans ${daysLeft} j`
    default:
      return formatExpiryDate(expiresOn, daysLeft)
  }
}

export function isExpiringSoon(expiryStatus: Batch['expiryStatus']) {
  return expiryStatus === 'expired' || expiryStatus === 'soon' || expiryStatus === 'check'
}
