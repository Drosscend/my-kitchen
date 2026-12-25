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
			...request.only(['quantity', 'unit', 'category', 'state', 'isInBasket']),
			householdId: householdId.toString(),
			id: params.id,
		});

		if (!result.ok) {
			if (result.error.type === 'incompatible_unit') {
				session.flashInputErrors({ unit: refusalText(i18n, result.error) });
			} else if (result.error.type === 'invalid_purchase_quantity') {
				session.flashInputErrors({ quantity: refusalText(i18n, result.error) });
			} else {
				session.flash('error', refusalText(i18n, result.error));
			}
		}

		return response.redirect().toRoute('shopping.index', { household: params.household });
	}
}
