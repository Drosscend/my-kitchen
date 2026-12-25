import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AddShoppingItemController {
	constructor(private readonly addShoppingItems: AddShoppingItems) {}

	async execute({ request, response, auth, householdId, session, i18n }: HttpContext) {
		const result = await this.addShoppingItems.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
			items: [request.only(['name', 'state'])],
		});

		if (result.ok) {
			const isAdded = result.value.added.length > 0;
			const [{ id, name }] = isAdded ? result.value.added : result.value.alreadyListed;
			session.flash('listed', { id, name, isAdded });
			session.flash('event', { name: 'shopping-item-add' });
		} else {
			session.flash('error', refusalText(i18n, result.error));
		}

		return response.redirect().back();
	}
}
