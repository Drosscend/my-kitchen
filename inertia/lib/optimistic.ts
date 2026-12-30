import { type PageProps } from '@inertiajs/core';
import { type Data } from '@generated/data';
import { type Ingredient } from '~/lib/catalog';
import { type ShoppingItem } from '~/lib/shopping_types';

interface PageLists {
	ingredients: Ingredient;
	items: ShoppingItem;
	pushDevices: Data.Notifications.PushDevice;
	invitations: Data.Households.ReceivedInvitation;
}

function listOf<TList extends keyof PageLists>(props: PageProps, list: TList) {
	// SAFETY: Each of these props bears the same name on every page that shows its rows.
	return (props as Record<TList, PageLists[TList][]>)[list];
}

/**
 * Inertia replays the change over each answer of the server until its own arrives: compute it from the item received,
 * never from the one on screen.
 */
export function withItemChanged<TList extends keyof PageLists>(
	list: TList,
	id: string,
	change: (item: PageLists[TList]) => PageLists[TList],
) {
	return (props: PageProps) => ({
		[list]: listOf(props, list).map((item) => (item.id === id ? change(item) : item)),
	});
}

/**
 * Without an item to follow, it comes first in its aisle, not in the whole list.
 */
export function withItemPlaced(id: string, aisle: ShoppingItem['aisle'], previousId: string | null) {
	return (props: PageProps) => {
		const items = listOf(props, 'items');
		const placed = items.filter((item) => item.id === id).map((item) => ({ ...item, aisle }));
		const others = items.filter((item) => item.id !== id);

		const index = previousId
			? others.findIndex((item) => item.id === previousId) + 1
			: others.findIndex((item) => item.aisle === aisle);

		return { items: others.toSpliced(index === -1 ? others.length : index, 0, ...placed) };
	};
}

export function withItemRemoved(list: keyof PageLists, id: string) {
	return (props: PageProps) => ({ [list]: listOf(props, list).filter((item) => item.id !== id) });
}
