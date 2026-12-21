import { inject } from '@adonisjs/core';
import { shoppingErrorMessages } from '#app/inventory/error_messages';
import { StorePurchases } from '#inventory/actions/store_purchases';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class StorePurchasesController {
	static readonly validator = StorePurchases.validator;

	constructor(private readonly storePurchases: StorePurchases) {}

	async execute({ request, response, auth, householdId, session, params }: HttpContext) {
		const result = await this.storePurchases.execute(auth.getUserOrFail(), {
			...request.only(['purchases', 'discarded']),
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			session.flash('error', shoppingErrorMessages[result.error.type]);

			return response.redirect().toRoute('shopping.index', { household: params.household });
		}

		if (result.value.length > 0) {
			session.flash(
				'success',
				result.value.length > 1
					? `${result.value.length} produits rangés dans l'inventaire`
					: `1 produit rangé dans l'inventaire`,
			);
			session.flash('event', { name: 'purchases-store', data: { count: result.value.length } });
		}

		return response.redirect().toRoute('shopping.index', { household: params.household });
	}
}
