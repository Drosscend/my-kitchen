import { useRouter } from '@adonisjs/inertia/react';
import { useState } from 'react';
import { roundQuantity, totalAmount } from '#core/quantity';
import { type Batch, type Ingredient } from '~/lib/catalog';
import { withItemChanged, withItemRemoved } from '~/lib/optimistic';
import { stockStep } from '~/lib/stock_step';
import { useHousehold } from '~/lib/use_household';

export const VISIT_OPTIONS = { preserveScroll: true, preserveState: true } as const;

type IngredientChanges = Partial<Pick<Ingredient, 'name' | 'quantity' | 'lowStockThreshold'>>;

/**
 * Several batches share a new quantity by rules of the server: only a batch alone shows it at once.
 */
function withQuantity({ unit, batches }: Ingredient, quantity: number | undefined) {
	const [batch, ...others] = batches;
	const isCountedAlone = batch && others.length === 0 && batch.unit === unit;

	return isCountedAlone && quantity !== undefined ? [{ ...batch, quantity }] : batches;
}

function withBatches(ingredient: Ingredient, batches: Batch[]): Ingredient {
	return { ...ingredient, quantity: 0, ...totalAmount(batches), batches };
}

export function useIngredientActions(ingredient: Ingredient) {
	const household = useHousehold();
	const router = useRouter();
	const [errors, setErrors] = useState<Record<string, string>>({});
	const routeParams = { household: household.id, id: ingredient.id };

	function update(changes: IngredientChanges) {
		router.visit(
			{ route: 'inventory.update', routeParams },
			{
				...VISIT_OPTIONS,
				data: changes,
				optimistic: withItemChanged('ingredients', ingredient.id, (current) => ({
					...current,
					...changes,
					batches: withQuantity(current, changes.quantity),
				})),
				onStart: () => setErrors({}),
				onError: setErrors,
			},
		);
	}

	function updateField(field: 'category' | 'state', value: string) {
		if (value === ingredient[field]) {
			return;
		}

		router.visit(
			{ route: 'inventory.update', routeParams },
			{
				...VISIT_OPTIONS,
				data: { [field]: value },
				optimistic: withItemChanged('ingredients', ingredient.id, (current) => ({ ...current, [field]: value })),
			},
		);
	}

	function adjustBatch(batch: Batch, button: 'minus' | 'plus') {
		const step = stockStep(batch, button);
		const delta = button === 'minus' ? -step : step;

		router.visit(
			{ route: 'inventory.batches.adjust', routeParams: { ...routeParams, batchId: batch.id } },
			{
				...VISIT_OPTIONS,
				data: { delta },
				optimistic: withItemChanged('ingredients', ingredient.id, (current) =>
					withBatches(
						current,
						current.batches
							.map((item) =>
								item.id === batch.id ? { ...item, quantity: roundQuantity(item.quantity + delta) } : item,
							)
							.filter(({ quantity }) => quantity > 0),
					),
				),
			},
		);
	}

	function removeBatch(batchId: Batch['id'], isFinished: boolean) {
		router.visit(
			{ route: 'inventory.batches.destroy', routeParams: { ...routeParams, batchId } },
			{
				...VISIT_OPTIONS,
				data: { isFinished },
				optimistic: withItemChanged('ingredients', ingredient.id, (current) =>
					withBatches(
						current,
						current.batches.filter(({ id }) => id !== batchId),
					),
				),
			},
		);
	}

	function addToShoppingList() {
		router.visit(
			{ route: 'shopping.store', routeParams: { household: household.id } },
			{ ...VISIT_OPTIONS, data: { name: ingredient.name, state: ingredient.state } },
		);
	}

	function destroy() {
		router.visit(
			{ route: 'inventory.destroy', routeParams },
			{ ...VISIT_OPTIONS, optimistic: withItemRemoved('ingredients', ingredient.id) },
		);
	}

	return { errors, update, updateField, adjustBatch, removeBatch, addToShoppingList, destroy };
}
