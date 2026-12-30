import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { SaveTripPayment } from '#inventory/actions/save_trip_payment';
import { ShoppingTripQuery } from '#inventory/queries/shopping_trip_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class SaveTripPaymentController {
	static readonly validator = SaveTripPayment.validator;

	constructor(
		private readonly saveTripPayment: SaveTripPayment,
		private readonly shoppingTrip: ShoppingTripQuery,
	) {}

	async execute({ request, response, auth, householdId, session, params, i18n }: HttpContext) {
		const user = auth.getUserOrFail();
		const payment = request.only(['shop', 'total', 'nonFoodTotal']);

		const result = await this.saveTripPayment.execute(user, {
			...payment,
			id: params.id,
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().back();
		}

		const trip = await this.shoppingTrip.execute(user, householdId, params.id);

		if (trip) {
			const { shop, total } = trip;
			session.flash('purchased', { tripId: trip.id, count: trip.storedCount, payment: { shop, total } });
			session.flash('event', { name: 'trip-payment', data: { hasTotal: total !== null, hasShop: shop !== null } });
		}

		return response.redirect().back();
	}
}
