import { type Data } from '@generated/data';
import { useMoneyFormat } from '~/lib/money';
import { useQuantityFormat } from '~/lib/quantities';
import { useTranslate } from '~/lib/translate';

export type PriceHistory = Data.Inventory.PriceHistory;

export type ShoppingPrices = Data.Inventory.ShoppingPrices;

export type RecipeCost = Data.Recipes.RecipeCost;

export type UnitPrice = Pick<PriceHistory, 'cents' | 'currency' | 'unit' | 'container'>;

const PRICED_UNITS = { g: 'kg', mL: 'L', piece: 'piece' } as const;

/**
 * "9,90 €/kg", "2,10 €/pot".
 */
export function usePriceFormat({ currency, unit, container }: Omit<UnitPrice, 'cents'>) {
	const t = useTranslate();
	const { money, change } = useMoneyFormat(currency);
	const { unitLabel } = useQuantityFormat();
	const label = unitLabel({ unit: PRICED_UNITS[unit], container: unit === 'piece' ? container : null }, 1);

	return {
		money,
		change,
		unit: label,
		perUnit: (cents: number) => t('prices.per_unit', { price: money(cents), unit: label }),
	};
}
