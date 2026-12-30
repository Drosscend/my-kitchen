import { BaseTransformer } from '@adonisjs/core/transformers';
import type { ShoppingTripView } from '#inventory/queries/shopping_trip_query';

export default class ShoppingTripTransformer extends BaseTransformer<ShoppingTripView> {
	toObject() {
		return this.pick(this.resource, ['id', 'boughtOn', 'shop', 'total', 'nonFoodTotal', 'items']);
	}
}
