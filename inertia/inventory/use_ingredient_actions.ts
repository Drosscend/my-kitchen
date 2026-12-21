import { useRouter } from '@adonisjs/inertia/react';
import { useState } from 'react';
import { useHousehold } from '~/households/use_household';
import { type Ingredient } from '~/inventory/catalog';

export const VISIT_OPTIONS = { preserveScroll: true, preserveState: true } as const;

type IngredientChanges = Partial<Pick<Ingredient, 'name' | 'quantity' | 'lowStockThreshold'>>;

export function useIngredientActions(ingredient: Ingredient) {
	const household = useHousehold();
	const router = useRouter();
	const [errors, setErrors] = useState<Record<string, string>>({});
	const routeParams = { household: household.id, id: ingredient.id };

	function update(changes: IngredientChanges) {
		router.visit(
			{ route: 'inventory.update', routeParams },
			{ ...VISIT_OPTIONS, data: changes, onStart: () => setErrors({}), onError: setErrors },
		);
	}

	function updateField(field: 'unit' | 'category' | 'state', value: string) {
		if (value !== ingredient[field]) {
			router.visit({ route: 'inventory.update', routeParams }, { ...VISIT_OPTIONS, data: { [field]: value } });
		}
	}

	function adjust(delta: number) {
		router.visit({ route: 'inventory.adjust', routeParams }, { ...VISIT_OPTIONS, data: { delta } });
	}

	function addToShoppingList() {
		router.visit(
			{ route: 'shopping.store', routeParams: { household: household.id } },
			{ ...VISIT_OPTIONS, data: { name: ingredient.name, state: ingredient.state } },
		);
	}

	function destroy() {
		router.visit({ route: 'inventory.destroy', routeParams }, VISIT_OPTIONS);
	}

	return { errors, update, updateField, adjust, addToShoppingList, destroy };
}
