import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { UpdateIngredient } from '#inventory/actions/update_ingredient';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateIngredientController {
	static readonly validator = UpdateIngredient.validator;

	constructor(private readonly updateIngredient: UpdateIngredient) {}

	async execute({ request, response, auth, householdId, session, params, i18n }: HttpContext) {
		const result = await this.updateIngredient.execute(auth.getUserOrFail(), {
			...request.only(['name', 'quantity', 'unit', 'category', 'state', 'lowStockThreshold']),
			householdId: householdId.toString(),
			id: params.id,
		});

		if (!result.ok) {
			session.flash('error', refusalText(i18n, result.error));
		} else if (result.value.listed) {
			const { id, name } = result.value.listed;
			session.flash('listed', { id, name, isAdded: true });
		}

		return response.redirect().toRoute('inventory.index', { household: params.household });
	}
}
