import { inject } from '@adonisjs/core';
import { shoppingErrorMessages } from '#app/inventory/error_messages';
import { RestoreShoppingItem } from '#inventory/actions/restore_shopping_item';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RestoreShoppingItemController {
	static readonly validator = RestoreShoppingItem.validator;

	constructor(private readonly restoreShoppingItem: RestoreShoppingItem) {}

	async execute({ request, response, auth, householdId, session, params }: HttpContext) {
		const result = await this.restoreShoppingItem.execute(auth.getUserOrFail(), {
			...request.only(['ingredientId', 'name', 'quantity', 'unit', 'category', 'state', 'isInBasket', 'createdAt']),
			householdId: householdId.toString(),
		});

		if (result.ok) {
			const { item: restored, isRestored } = result.value;
			session.flash('listed', { id: restored.id, name: restored.name, isAdded: isRestored });
		} else {
			session.flash('error', shoppingErrorMessages[result.error.type]);
		}

		return response.redirect().toRoute('shopping.index', { household: params.household });
	}
}
