import { useRouter } from '@adonisjs/inertia/react';
import { withItemChanged, withItemRemoved } from '~/lib/optimistic';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useHousehold } from '~/lib/use_household';

export function useShoppingItemActions(item: ShoppingItem) {
	const household = useHousehold();
	const router = useRouter();
	const routeParams = { household: household.id, id: item.id };

	function toggle() {
		const isInBasket = !item.isInBasket;

		router.visit(
			{ route: 'shopping.update', routeParams },
			{
				preserveScroll: true,
				preserveState: true,
				data: { isInBasket },
				optimistic: withItemChanged('items', item.id, (current) => ({ ...current, isInBasket })),
			},
		);
	}

	function remove() {
		router.visit(
			{ route: 'shopping.destroy', routeParams },
			{ preserveScroll: true, preserveState: true, optimistic: withItemRemoved('items', item.id) },
		);
	}

	return { toggle, remove };
}
