import { inject } from '@adonisjs/core';
import { ingredientErrorMessages } from '#app/inventory/error_messages';
import { RemoveIngredientBatch } from '#inventory/actions/remove_ingredient_batch';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RemoveIngredientBatchController {
	constructor(private readonly removeIngredientBatch: RemoveIngredientBatch) {}

	async execute({ response, auth, householdId, session, params }: HttpContext) {
		const result = await this.removeIngredientBatch.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
			id: params.id,
			batchId: params.batchId,
		});

		if (!result.ok) {
			session.flash('error', ingredientErrorMessages[result.error.type]);
		} else if (result.value.listed) {
			const { id, name } = result.value.listed;
			session.flash('listed', { id, name, isAdded: true });
		}

		return response.redirect().toRoute('inventory.index', { household: params.household });
	}
}
