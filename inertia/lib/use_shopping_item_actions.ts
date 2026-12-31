import { useRouter } from '@adonisjs/inertia/react';
import { type Amount } from '~/lib/amount_choice';
import { withItemChanged, withItemRemoved } from '~/lib/optimistic';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useHousehold } from '~/lib/use_household';

export interface ItemDetails {
	name?: string;
	category?: string;
}

export function useShoppingItemActions(item: ShoppingItem) {
	const household = useHousehold();
	const router = useRouter();
	const routeParams = { household: household.id, id: item.id };

	function update({ category, ...shown }: Partial<Pick<ShoppingItem, 'wanted' | 'taken'>> & ItemDetails) {
		router.visit(
			{ route: 'shopping.update', routeParams },
			{
				preserveScroll: true,
				preserveState: true,
				data: { ...shown, category },
				optimistic: withItemChanged('items', item.id, (current) => ({ ...current, ...shown })),
			},
		);
	}

	function remove() {
		router.visit(
			{ route: 'shopping.destroy', routeParams },
			{ preserveScroll: true, preserveState: true, optimistic: withItemRemoved('items', item.id) },
		);
	}

	return {
		want: (wanted: Amount, details: ItemDetails) => update({ wanted, ...details }),
		take: (taken: Amount) => update({ taken }),
		putBack: () => update({ taken: null }),
		remove,
	};
}
