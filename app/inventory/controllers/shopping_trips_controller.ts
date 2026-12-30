import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import InventorySettingsTransformer from '#app/inventory/transformers/inventory_settings_transformer';
import PurchasedProductTransformer from '#app/inventory/transformers/purchased_product_transformer';
import ReceiptToCheckTransformer from '#app/inventory/transformers/receipt_to_check_transformer';
import TripMonthTransformer from '#app/inventory/transformers/trip_month_transformer';
import { tripsByMonth } from '#inventory/domain/spending';
import { InventorySettingsQuery } from '#inventory/queries/inventory_settings_query';
import { PurchaseSearchQuery } from '#inventory/queries/purchase_search_query';
import { ReceiptsToCheckQuery } from '#inventory/queries/receipts_to_check_query';
import { ShoppingTripsQuery } from '#inventory/queries/shopping_trips_query';
import { ReceiptReader } from '#inventory/services/receipt_reader';

@inject()
export default class ShoppingTripsController {
	constructor(
		private readonly shoppingTrips: ShoppingTripsQuery,
		private readonly purchaseSearch: PurchaseSearchQuery,
		private readonly inventorySettings: InventorySettingsQuery,
		private readonly receiptsToCheck: ReceiptsToCheckQuery,
	) {}

	async render({ auth, householdId, inertia, request }: HttpContext) {
		const user = auth.getUserOrFail();
		const search = String(request.input('search') ?? '');
		const trips = await this.shoppingTrips.execute(user, householdId);
		const products = await this.purchaseSearch.execute(user, householdId, { search });
		const settings = await this.inventorySettings.execute(user, householdId);
		const receipts = await this.receiptsToCheck.execute(user, householdId);

		const isFound = trips && products && settings && receipts;

		if (!isFound) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('purchases/index', {
			search,
			months: TripMonthTransformer.transform(tripsByMonth(trips)),
			products: PurchasedProductTransformer.transform(products),
			settings: InventorySettingsTransformer.transform(settings),
			canScan: ReceiptReader.isConfigured(),
			receipts: ReceiptToCheckTransformer.transform(receipts),
		});
	}
}
