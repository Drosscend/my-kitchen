import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { RemoveIngredient } from '#inventory/actions/remove_ingredient';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RemoveIngredientController {
	constructor(private readonly removeIngredient: RemoveIngredient) {}

	async execute({ response, auth, householdId, params }: HttpContext) {
		const result = await this.removeIngredient.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
			id: params.id,
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		return response.redirect().toRoute('inventory.index', { household: params.household });
	}
}
