import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { RemoveIngredient } from '#inventory/actions/remove_ingredient';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RemoveIngredientController {
	constructor(private readonly removeIngredient: RemoveIngredient) {}

	async execute({ response, auth, householdId, session, params, i18n }: HttpContext) {
		const result = await this.removeIngredient.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
			id: params.id,
		});

		if (!result.ok) {
			session.flash('error', refusalText(i18n, result.error));
		}

		return response.redirect().toRoute('inventory.index', { household: params.household });
	}
}
