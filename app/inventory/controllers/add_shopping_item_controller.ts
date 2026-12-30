import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AddShoppingItemController {
	constructor(private readonly addShoppingItems: AddShoppingItems) {}

	async execute({ request, response, auth, householdId, session }: HttpContext) {
		const result = await this.addShoppingItems.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
			items: [request.only(['name', 'state'])],
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		const isAdded = result.value.added.length > 0;
		const [{ id, name, ingredientId }] = isAdded ? result.value.added : result.value.alreadyListed;
		session.flash('listed', { id, name, ingredientId, isAdded });
		session.flash('event', { name: 'shopping-item-add' });

		return response.redirect().back();
	}
}
