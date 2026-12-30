import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import ReceiptToCheckTransformer from '#app/inventory/transformers/receipt_to_check_transformer';
import TripMonthTransformer from '#app/inventory/transformers/trip_month_transformer';
import { tripsByMonth } from '#inventory/domain/spending';
import { ReceiptsToCheckQuery } from '#inventory/queries/receipts_to_check_query';
import { ShoppingTripsQuery } from '#inventory/queries/shopping_trips_query';
import { ReceiptReader } from '#inventory/services/receipt_reader';

@inject()
export default class ShoppingTripsController {
	constructor(
		private readonly shoppingTrips: ShoppingTripsQuery,
		private readonly receiptsToCheck: ReceiptsToCheckQuery,
	) {}

	async render({ auth, householdId, inertia }: HttpContext) {
		const user = auth.getUserOrFail();
		const trips = await this.shoppingTrips.execute(user, householdId);
		const receipts = await this.receiptsToCheck.execute(user, householdId);

		if (!trips || !receipts) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('purchases/index', {
			months: TripMonthTransformer.transform(tripsByMonth(trips)),
			canScan: ReceiptReader.isConfigured(),
			receipts: ReceiptToCheckTransformer.transform(receipts),
		});
	}
}
