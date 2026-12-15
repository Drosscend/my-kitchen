import type { Amount } from '#inventory/domain/shopping_item'

/**
 * A recipe writes its units freely. Null when its amount says nothing of
 * what to buy: two spoons of oil, a pinch of salt.
 */
export function purchaseAmount(amount: number | null, unit: string | null): Amount | null {
  if (!amount) {
    return null
  }

  switch (unit?.toLowerCase() ?? '') {
    case 'g':
      return { quantity: amount, unit: 'g' }
    case 'kg':
      return { quantity: amount, unit: 'kg' }
    case 'ml':
      return { quantity: amount, unit: 'mL' }
    case 'cl':
      return { quantity: amount * 10, unit: 'mL' }
    case 'dl':
      return { quantity: amount * 100, unit: 'mL' }
    case 'l':
      return { quantity: amount, unit: 'L' }
    case '':
    case 'pièce':
    case 'pièces':
    case 'unité':
    case 'unités':
      return { quantity: Math.ceil(amount), unit: 'piece' }
    default:
      return null
  }
}
