import type { Locale } from '#core/domain/locale';
import type { Currency } from '#inventory/domain/spending';

export interface InventorySettings {
	tracksExpiry: boolean;
	tracksPrices: boolean;
	currency: Currency;
}

/**
 * Until a member chooses: dates and prices are followed, in the currency most readers of the language pay with.
 */
export function defaultInventorySettings(locale: Locale): InventorySettings {
	const currencies: Partial<Record<Locale, Currency>> = { 'pl': 'PLN', 'pt-BR': 'BRL' };

	return { tracksExpiry: true, tracksPrices: true, currency: currencies[locale] ?? 'EUR' };
}
