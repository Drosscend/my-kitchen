import { inject } from '@adonisjs/core';
import { ingredientErrorMessages } from '#app/inventory/error_messages';
import { UpdateIngredientBatch } from '#inventory/actions/update_ingredient_batch';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateIngredientBatchController {
	static readonly validator = UpdateIngredientBatch.validator;

	constructor(private readonly updateIngredientBatch: UpdateIngredientBatch) {}

	async execute({ request, response, auth, householdId, session, params }: HttpContext) {
		const result = await this.updateIngredientBatch.execute(auth.getUserOrFail(), {
			...request.only(['quantity', 'expiresOn', 'expiryKind']),
			householdId: householdId.toString(),
			id: params.id,
			batchId: params.batchId,
		});

		if (!result.ok) {
			if (result.error.type === 'invalid_expiry_date') {
				session.flashInputErrors({ expiresOn: ingredientErrorMessages[result.error.type] });
			} else {
				session.flash('error', ingredientErrorMessages[result.error.type]);
			}
		} else if (result.value.listed) {
			const { id, name } = result.value.listed;
			session.flash('listed', { id, name, isAdded: true });
		}

		return response.redirect().toRoute('inventory.index', { household: params.household });
	}
}
