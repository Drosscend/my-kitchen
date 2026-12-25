import { inject } from '@adonisjs/core';
import { shoppingErrorMessages } from '#app/inventory/error_messages';
import { RemoveShoppingItems } from '#inventory/actions/remove_shopping_items';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RemoveShoppingItemController {
	constructor(private readonly removeShoppingItems: RemoveShoppingItems) {}

	async execute({ response, auth, householdId, session, params }: HttpContext) {
		const result = await this.removeShoppingItems.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
			ids: [params.id],
		});

		if (!result.ok) {
			session.flash('error', shoppingErrorMessages[result.error.type]);

			return response.redirect().back();
		}

		const [removed] = result.value;

		if (removed) {
			session.flash('unlisted', {
				ingredientId: removed.ingredientId,
				name: removed.name,
				quantity: removed.quantity,
				unit: removed.unit,
				category: removed.category,
				state: removed.state,
				isInBasket: removed.isInBasket,
				createdAt: removed.createdAt.toISOString(),
			});
		}

		return response.redirect().back();
	}
}
