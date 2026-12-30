import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { UpdateShoppingItem } from '#inventory/actions/update_shopping_item';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateShoppingItemController {
	static readonly validator = UpdateShoppingItem.validator;

	constructor(private readonly updateShoppingItem: UpdateShoppingItem) {}

	async execute({ request, response, auth, householdId, params }: HttpContext) {
		const result = await this.updateShoppingItem.execute(auth.getUserOrFail(), {
			...request.only(['wanted', 'taken', 'category', 'state']),
			householdId: householdId.toString(),
			id: params.id,
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		return response.redirect().toRoute('shopping.index', { household: params.household });
	}
}
