import { useRouter } from '@adonisjs/inertia/react';
import { type Amount } from '~/lib/amount_choice';
import { withItemChanged, withItemRemoved } from '~/lib/optimistic';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useHousehold } from '~/lib/use_household';

export function useShoppingItemActions(item: ShoppingItem) {
	const household = useHousehold();
	const router = useRouter();
	const routeParams = { household: household.id, id: item.id };

	function update(changes: Partial<Pick<ShoppingItem, 'wanted' | 'taken'>> & { category?: string }) {
		const { category, ...amounts } = changes;

		router.visit(
			{ route: 'shopping.update', routeParams },
			{
				preserveScroll: true,
				preserveState: true,
				data: { ...amounts, category },
				optimistic: withItemChanged('items', item.id, (current) => ({ ...current, ...amounts })),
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
		want: (wanted: Amount, category?: string) => update({ wanted, category }),
		take: (taken: Amount) => update({ taken }),
		putBack: () => update({ taken: null }),
		remove,
	};
}
