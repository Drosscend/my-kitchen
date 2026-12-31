import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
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
			throw new OperationRefused(result.error);
		}

		const [removed] = result.value;

		if (removed) {
			session.flash('unlisted', {
				ingredientId: removed.ingredientId,
				name: removed.name,
				wanted: removed.askedAmount,
				taken: removed.taken,
				isAsked: removed.isAsked,
				isAnswered: removed.need?.isAnswered ?? false,
				category: removed.category,
				state: removed.state,
				createdAt: removed.createdAt.toISOString(),
			});
		}

		return response.redirect().back();
	}
}
