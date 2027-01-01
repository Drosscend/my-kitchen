import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { AdjustIngredientBatch } from '#inventory/actions/adjust_ingredient_batch';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AdjustIngredientBatchController {
	static readonly validator = AdjustIngredientBatch.validator;

	constructor(private readonly adjustIngredientBatch: AdjustIngredientBatch) {}

	async execute({ request, response, auth, householdId, session, params }: HttpContext) {
		const result = await this.adjustIngredientBatch.execute(auth.getUserOrFail(), {
			...request.only(['delta']),
			householdId: householdId.toString(),
			id: params.id,
			batchId: params.batchId,
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		const { ingredient, listed, taken } = result.value;
		const { expiry, ...amount } = taken;

		if (!ingredient.batches.some(({ id }) => id === params.batchId)) {
			session.flash('removedBatch', {
				isFinished: false,
				ingredientId: ingredient.id,
				name: ingredient.name,
				batch: { ...amount, expiresOn: expiry?.on ?? null, expiryKind: expiry?.kind },
			});
		}

		if (listed) {
			const { id, name, ingredientId } = listed;
			session.flash('listed', { id, name, ingredientId, isAdded: true });
		}

		return response.redirect().toRoute('inventory.index', { household: params.household });
	}
}
