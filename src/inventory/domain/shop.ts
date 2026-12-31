import { normalizeText } from '#core/text';

/**
 * Two shops of a chain have prices of their own: the town, or the district, tells them apart.
 */
export interface Shop {
	name: string;
	town: string | null;
}

export function parseShop({ shop, town }: { shop: string | null; town: string | null }): Shop | null {
	return shop === null ? null : { name: shop, town };
}

export function shopKey({ name, town }: Shop) {
	return `${normalizeText(name)}, ${normalizeText(town ?? '')}`;
}

export function isSameShop(first: Shop, second: Shop) {
	return shopKey(first) === shopKey(second);
}
