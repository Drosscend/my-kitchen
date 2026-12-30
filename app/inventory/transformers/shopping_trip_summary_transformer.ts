import { BaseTransformer } from '@adonisjs/core/transformers';
import type { ShoppingTripSummary } from '#inventory/queries/shopping_trips_query';

export default class ShoppingTripSummaryTransformer extends BaseTransformer<ShoppingTripSummary> {
	toObject() {
		return this.pick(this.resource, ['id', 'boughtOn', 'shop', 'itemCount', 'total']);
	}
}
