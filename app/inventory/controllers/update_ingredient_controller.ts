import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { UpdateIngredient } from '#inventory/actions/update_ingredient';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateIngredientController {
	static readonly validator = UpdateIngredient.validator;

	constructor(private readonly updateIngredient: UpdateIngredient) {}

	async execute({ request, response, auth, householdId, session, params }: HttpContext) {
		const result = await this.updateIngredient.execute(auth.getUserOrFail(), {
			...request.only(['name', 'quantity', 'unit', 'category', 'state', 'lowStockThreshold']),
			householdId: householdId.toString(),
			id: params.id,
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		if (result.value.listed) {
			const { id, name, ingredientId } = result.value.listed;
			session.flash('listed', { id, name, ingredientId, isAdded: true });
		}

		return response.redirect().toRoute('inventory.index', { household: params.household });
	}
}
