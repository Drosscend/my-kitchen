import { inject } from '@adonisjs/core';
import { ingredientErrorMessages } from '#app/inventory/error_messages';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AddIngredientController {
	static readonly validator = AddIngredient.validator;

	constructor(private readonly addIngredient: AddIngredient) {}

	async execute({ request, response, auth, householdId, session, params }: HttpContext) {
		const result = await this.addIngredient.execute(auth.getUserOrFail(), {
			...request.only(['name', 'quantity', 'unit', 'category', 'state', 'expiresOn', 'expiryKind']),
			householdId: householdId.toString(),
		});

		if (result.ok) {
			session.flash('stored', { id: result.value.id });
			session.flash('event', { name: 'ingredient-add' });
		} else if (result.error.type === 'household_not_found') {
			session.flash('error', ingredientErrorMessages[result.error.type]);
		} else {
			session.flashInputErrors({ expiresOn: ingredientErrorMessages[result.error.type] });
		}

		return response.redirect().toRoute('inventory.index', { household: params.household });
	}
}
