import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import PurchasedProductTransformer from '#app/inventory/transformers/purchased_product_transformer';
import SpendingSettingsTransformer from '#app/inventory/transformers/spending_settings_transformer';
import TripMonthTransformer from '#app/inventory/transformers/trip_month_transformer';
import { tripsByMonth } from '#inventory/domain/spending';
import { PurchaseSearchQuery } from '#inventory/queries/purchase_search_query';
import { ShoppingTripsQuery } from '#inventory/queries/shopping_trips_query';
import { SpendingSettingsQuery } from '#inventory/queries/spending_settings_query';

@inject()
export default class ShoppingTripsController {
	constructor(
		private readonly shoppingTrips: ShoppingTripsQuery,
		private readonly purchaseSearch: PurchaseSearchQuery,
		private readonly spendingSettings: SpendingSettingsQuery,
	) {}

	async render({ auth, householdId, inertia, request }: HttpContext) {
		const user = auth.getUserOrFail();
		const search = String(request.input('search') ?? '');
		const trips = await this.shoppingTrips.execute(user, householdId);
		const products = await this.purchaseSearch.execute(user, householdId, { search });
		const settings = await this.spendingSettings.execute(user, householdId);

		if (!trips || !products || !settings) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('purchases/index', {
			search,
			months: TripMonthTransformer.transform(tripsByMonth(trips)),
			products: PurchasedProductTransformer.transform(products),
			settings: SpendingSettingsTransformer.transform(settings),
		});
	}
}
