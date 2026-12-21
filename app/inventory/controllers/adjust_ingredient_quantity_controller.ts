import { inject } from '@adonisjs/core';
import { ingredientErrorMessages } from '#app/inventory/error_messages';
import { AdjustIngredientQuantity } from '#inventory/actions/adjust_ingredient_quantity';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AdjustIngredientQuantityController {
	static readonly validator = AdjustIngredientQuantity.validator;

	constructor(private readonly adjustIngredientQuantity: AdjustIngredientQuantity) {}

	async execute({ request, response, auth, householdId, session, params }: HttpContext) {
		const result = await this.adjustIngredientQuantity.execute(auth.getUserOrFail(), {
			...request.only(['delta']),
			householdId: householdId.toString(),
			id: params.id,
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
