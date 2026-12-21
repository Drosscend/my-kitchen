import { inject } from '@adonisjs/core';
import { shoppingErrorMessages } from '#app/inventory/error_messages';
import { UpdateShoppingItem } from '#inventory/actions/update_shopping_item';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateShoppingItemController {
	static readonly validator = UpdateShoppingItem.validator;

	constructor(private readonly updateShoppingItem: UpdateShoppingItem) {}

	async execute({ request, response, auth, householdId, session, params }: HttpContext) {
		const result = await this.updateShoppingItem.execute(auth.getUserOrFail(), {
			...request.only(['quantity', 'unit', 'category', 'state', 'isInBasket']),
			householdId: householdId.toString(),
			id: params.id,
		});

		if (!result.ok) {
			session.flash('error', shoppingErrorMessages[result.error.type]);
		}

		return response.redirect().toRoute('shopping.index', { household: params.household });
	}
}
