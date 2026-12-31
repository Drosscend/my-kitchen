import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { UpdateShoppingItem } from '#inventory/actions/update_shopping_item';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateShoppingItemController {
	static readonly validator = UpdateShoppingItem.validator;

	constructor(private readonly updateShoppingItem: UpdateShoppingItem) {}

	async execute({ request, response, auth, householdId, session, params }: HttpContext) {
		const result = await this.updateShoppingItem.execute(auth.getUserOrFail(), {
			...request.only(['name', 'wanted', 'taken', 'category', 'state']),
			householdId: householdId.toString(),
			id: params.id,
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		const { id, name, ingredientId } = result.value;

		if (id !== params.id) {
			session.flash('listed', { id, name, ingredientId, isAdded: false });
		}

		return response.redirect().toRoute('shopping.index', { household: params.household });
	}
}
