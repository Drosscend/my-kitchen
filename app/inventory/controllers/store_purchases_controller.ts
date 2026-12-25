import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { StorePurchases } from '#inventory/actions/store_purchases';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class StorePurchasesController {
	static readonly validator = StorePurchases.validator;

	constructor(private readonly storePurchases: StorePurchases) {}

	async execute({ request, response, auth, householdId, session, params, i18n }: HttpContext) {
		const result = await this.storePurchases.execute(auth.getUserOrFail(), {
			...request.only(['purchases', 'discarded']),
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().toRoute('shopping.index', { household: params.household });
		}

		if (result.value.length > 0) {
			session.flash('success', i18n.t('notices.purchases_stored', { count: result.value.length }));
			session.flash('event', { name: 'purchases-store', data: { count: result.value.length } });
		}

		return response.redirect().toRoute('shopping.index', { household: params.household });
	}
}
