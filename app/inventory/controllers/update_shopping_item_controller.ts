import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { UpdateShoppingItem } from '#inventory/actions/update_shopping_item';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateShoppingItemController {
	static readonly validator = UpdateShoppingItem.validator;

	constructor(private readonly updateShoppingItem: UpdateShoppingItem) {}

	async execute({ request, response, auth, householdId, session, params, i18n }: HttpContext) {
		const result = await this.updateShoppingItem.execute(auth.getUserOrFail(), {
			...request.only(['quantity', 'unit', 'container', 'size', 'category', 'state', 'isInBasket']),
			householdId: householdId.toString(),
			id: params.id,
		});

		if (!result.ok) {
			session.flash('error', refusalText(i18n, result.error));
		}

		return response.redirect().toRoute('shopping.index', { household: params.household });
	}
}
