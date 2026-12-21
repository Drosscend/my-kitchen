import { inject } from '@adonisjs/core';
import { ingredientErrorMessages } from '#app/inventory/error_messages';
import { AddIngredientBatch } from '#inventory/actions/add_ingredient_batch';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AddIngredientBatchController {
	static readonly validator = AddIngredientBatch.validator;

	constructor(private readonly addIngredientBatch: AddIngredientBatch) {}

	async execute({ request, response, auth, householdId, session, params }: HttpContext) {
		const result = await this.addIngredientBatch.execute(auth.getUserOrFail(), {
			...request.only(['quantity', 'expiresOn', 'expiryKind']),
			householdId: householdId.toString(),
			id: params.id,
		});

		if (!result.ok) {
			if (result.error.type === 'invalid_expiry_date' || result.error.type === 'missing_expiry_date') {
				session.flashInputErrors({ expiresOn: ingredientErrorMessages[result.error.type] });
			} else {
				session.flash('error', ingredientErrorMessages[result.error.type]);
			}
		}

		return response.redirect().toRoute('inventory.index', { household: params.household });
	}
}
