import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import InventorySettingsTransformer from '#app/inventory/transformers/inventory_settings_transformer';
import ShoppingTripTransformer from '#app/inventory/transformers/shopping_trip_transformer';
import { InventorySettingsQuery } from '#inventory/queries/inventory_settings_query';
import { ShoppingTripQuery } from '#inventory/queries/shopping_trip_query';
import { SuggestedShopsQuery } from '#inventory/queries/suggested_shops_query';

@inject()
export default class ShoppingTripController {
	constructor(
		private readonly shoppingTrip: ShoppingTripQuery,
		private readonly inventorySettings: InventorySettingsQuery,
		private readonly suggestedShops: SuggestedShopsQuery,
	) {}

	async render({ auth, householdId, inertia, params }: HttpContext) {
		const user = auth.getUserOrFail();
		const trip = await this.shoppingTrip.execute(user, householdId, params.id);
		const settings = await this.inventorySettings.execute(user, householdId);
		const shops = await this.suggestedShops.execute(user, householdId);

		if (!trip || !settings || !shops) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('purchases/show', {
			trip: ShoppingTripTransformer.transform(trip),
			settings: InventorySettingsTransformer.transform(settings),
			shops,
		});
	}
}
