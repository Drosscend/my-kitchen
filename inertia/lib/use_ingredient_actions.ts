import { useRouter } from '@adonisjs/inertia/react';
import { useState } from 'react';
import { roundQuantity } from '#core/quantity';
import { client } from '~/client';
import { toast } from '~/components/ui/toast';
import { type Batch, type Ingredient } from '~/lib/catalog';
import { withItemChanged, withItemRemoved } from '~/lib/optimistic';
import { pressStock, withBatches } from '~/lib/stock_presses';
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

/**
 * One toast at a time for the stock of a product, which a press on plus closes: its undo would count twice.
 */
export function stockToastId(ingredientId: string) {
	return `stock-${ingredientId}`;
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

		if (button === 'plus') {
			toast.dismiss(stockToastId(ingredient.id));
		}

		pressStock(batch.id, button === 'minus' ? -step : step, {
			send: (delta) => new Promise((resolve) => sendAdjustment(batch, delta, resolve)),
			sendOnExit: (delta) => {
				client
					.request('inventory.batches.adjust', {
						params: { ...routeParams, batchId: batch.id },
						body: { householdId: household.id, id: ingredient.id, batchId: batch.id, delta },
						keepalive: true,
						redirect: 'manual',
					})
					.catch(() => {});
			},
		});
	}

	function sendAdjustment(batch: Batch, delta: number, onFinish: () => void) {
		router.visit(
			{ route: 'inventory.batches.adjust', routeParams: { ...routeParams, batchId: batch.id } },
			{
				...VISIT_OPTIONS,
				onFinish,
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

	/**
	 * A first press on plus, on the batch that a press on minus emptied.
	 */
	function refillBatch({ unit, container, size, expiresOn, expiryKind, ...batch }: Batch) {
		toast.dismiss(stockToastId(ingredient.id));

		router.visit(
			{ route: 'inventory.batches.restore', routeParams },
			{
				...VISIT_OPTIONS,
				data: {
					quantity: stockStep({ ...batch, unit, container, size, quantity: 0 }, 'plus'),
					unit,
					container,
					size,
					expiresOn,
					expiryKind: expiryKind ?? undefined,
					reason: 'correction',
				},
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

	return { errors, update, updateField, adjustBatch, refillBatch, removeBatch, addToShoppingList, destroy };
}
