import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { RemoveIngredientBatch } from '#inventory/actions/remove_ingredient_batch';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RemoveIngredientBatchController {
	constructor(private readonly removeIngredientBatch: RemoveIngredientBatch) {}

	async execute({ request, response, auth, householdId, session, params }: HttpContext) {
		const result = await this.removeIngredientBatch.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
			id: params.id,
			batchId: params.batchId,
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		const { ingredient, listed, removed } = result.value;
		const { expiry, ...amount } = removed;
		const isFinished = request.input('isFinished') === true;

		session.flash('removedBatch', {
			isFinished,
			ingredientId: ingredient.id,
			name: ingredient.name,
			batch: { ...amount, expiresOn: expiry?.on ?? null, expiryKind: expiry?.kind },
		});

		session.flash('event', { name: 'batch-remove', data: { outcome: isFinished ? 'finished' : 'removed' } });

		if (listed) {
			const { id, name, ingredientId } = listed;
			session.flash('listed', { id, name, ingredientId, isAdded: true });
		}

		return response.redirect().toRoute('inventory.index', { household: params.household });
	}
}
