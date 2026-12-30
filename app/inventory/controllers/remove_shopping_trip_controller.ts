import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { RemoveShoppingTrip } from '#inventory/actions/remove_shopping_trip';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RemoveShoppingTripController {
	static readonly validator = RemoveShoppingTrip.validator;

	constructor(private readonly removeShoppingTrip: RemoveShoppingTrip) {}

	async execute({ response, auth, householdId, session, params, i18n }: HttpContext) {
		const result = await this.removeShoppingTrip.execute(auth.getUserOrFail(), {
			id: params.id,
			householdId: householdId.toString(),
		});

		if (result.ok) {
			session.flash('success', i18n.t('notices.trip_removed'));
		} else {
			session.flash('error', refusalText(i18n, result.error));
		}

		return response.redirect().toRoute('purchases.index', { household: params.household });
	}
}
