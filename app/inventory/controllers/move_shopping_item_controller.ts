import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { MoveShoppingItem } from '#inventory/actions/move_shopping_item';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class MoveShoppingItemController {
	static readonly validator = MoveShoppingItem.validator;

	constructor(private readonly moveShoppingItem: MoveShoppingItem) {}

	async execute({ request, response, auth, householdId, params }: HttpContext) {
		const result = await this.moveShoppingItem.execute(auth.getUserOrFail(), {
			...request.only(['aisle', 'previousId']),
			householdId: householdId.toString(),
			id: params.id,
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		return response.redirect().toRoute('shopping.index', { household: params.household });
	}
}
