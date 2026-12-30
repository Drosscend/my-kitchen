import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import ShoppingTripTransformer from '#app/inventory/transformers/shopping_trip_transformer';
import SpendingSettingsTransformer from '#app/inventory/transformers/spending_settings_transformer';
import { ShoppingTripQuery } from '#inventory/queries/shopping_trip_query';
import { SpendingSettingsQuery } from '#inventory/queries/spending_settings_query';
import { SuggestedShopsQuery } from '#inventory/queries/suggested_shops_query';

@inject()
export default class ShoppingTripController {
	constructor(
		private readonly shoppingTrip: ShoppingTripQuery,
		private readonly spendingSettings: SpendingSettingsQuery,
		private readonly suggestedShops: SuggestedShopsQuery,
	) {}

	async render({ auth, householdId, inertia, params }: HttpContext) {
		const user = auth.getUserOrFail();
		const trip = await this.shoppingTrip.execute(user, householdId, params.id);
		const settings = await this.spendingSettings.execute(user, householdId);
		const shops = await this.suggestedShops.execute(user, householdId);

		if (!trip || !settings || !shops) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('purchases/show', {
			trip: ShoppingTripTransformer.transform(trip),
			settings: SpendingSettingsTransformer.transform(settings),
			shops,
		});
	}
}
