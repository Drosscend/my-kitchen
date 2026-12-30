import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { refusalText } from '#app/shared/refusals';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AddIngredientController {
	static readonly validator = AddIngredient.validator;

	constructor(private readonly addIngredient: AddIngredient) {}

	async execute({ request, response, auth, householdId, session, params, i18n }: HttpContext) {
		const result = await this.addIngredient.execute(auth.getUserOrFail(), {
			...request.only([
				'name',
				'quantity',
				'unit',
				'container',
				'size',
				'category',
				'state',
				'expiresOn',
				'expiryKind',
			]),
			householdId: householdId.toString(),
		});

		if (result.ok) {
			session.flash('stored', { id: result.value.id });
			session.flash('event', { name: 'ingredient-add' });
		} else if (result.error.type === 'household_not_found' || result.error.type === 'invalid_pack') {
			throw new OperationRefused(result.error);
		} else {
			session.flashInputErrors({ expiresOn: refusalText(i18n, result.error) });
		}

		return response.redirect().toRoute('inventory.index', { household: params.household });
	}
}
