import { type Catalog } from '~/inventory/catalog'
import { formatAmount } from '~/recipes/format'

/**
 * "500 g", "2 sachets", and "× 3" for what is counted by the piece.
 */
export function purchaseLabel(quantity: number, unit: string, catalog: Catalog) {
  if (unit === 'piece' || unit === 'unit') {
    return `× ${formatAmount(quantity)}`
  }

  const option = catalog.units.find(({ value }) => value === unit)
  return `${formatAmount(quantity)} ${quantity > 1 ? option?.plural : option?.label}`
}
