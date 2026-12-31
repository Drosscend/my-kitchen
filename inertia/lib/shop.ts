import { type Shop } from '~/lib/shopping_types';

export function shopLabel({ name, town }: Shop) {
	return town ? `${name} ${town}` : name;
}

export const OTHER_SHOP = 'other';

/**
 * A shop in the course of being said: the button pressed, if any, and what its fields hold.
 */
export interface ShopChoice {
	button: string | null;
	name: string;
	town: string;
}

export function shopChoiceOf(shop: Shop | null): ShopChoice {
	return { button: shop && shopLabel(shop), name: shop?.name ?? '', town: shop?.town ?? '' };
}

/**
 * Null until somebody writes its name: a town alone is no shop.
 */
export function shopOfChoice({ name, town }: Pick<ShopChoice, 'name' | 'town'>): Shop | null {
	return name.trim() ? { name: name.trim(), town: town.trim() || null } : null;
}
