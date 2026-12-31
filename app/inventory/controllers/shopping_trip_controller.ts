import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import CatalogTransformer from '#app/inventory/transformers/catalog_transformer';
import ShoppingTripTransformer from '#app/inventory/transformers/shopping_trip_transformer';
import { catalogOptions } from '#inventory/domain/catalog';
import { ShoppingTripQuery } from '#inventory/queries/shopping_trip_query';
import { SuggestedShopsQuery } from '#inventory/queries/suggested_shops_query';

@inject()
export default class ShoppingTripController {
	constructor(
		private readonly shoppingTrip: ShoppingTripQuery,
		private readonly suggestedShops: SuggestedShopsQuery,
	) {}

	async render({ auth, householdId, inertia, params }: HttpContext) {
		const user = auth.getUserOrFail();
		const trip = await this.shoppingTrip.execute(user, householdId, params.id);
		const shops = await this.suggestedShops.execute(user, householdId);

		if (!trip || !shops) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('purchases/show', {
			trip: ShoppingTripTransformer.transform(trip),
			shops,
			catalog: CatalogTransformer.transform(catalogOptions()),
		});
	}
}
