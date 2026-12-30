import { BaseTransformer } from '@adonisjs/core/transformers';
import ShoppingTripSummaryTransformer from '#app/inventory/transformers/shopping_trip_summary_transformer';
import type { TripMonth } from '#inventory/domain/spending';
import type { ShoppingTripSummary } from '#inventory/queries/shopping_trips_query';

export default class TripMonthTransformer extends BaseTransformer<TripMonth<ShoppingTripSummary>> {
	toObject() {
		return {
			...this.pick(this.resource, ['month', 'total']),
			trips: ShoppingTripSummaryTransformer.transform(this.resource.trips),
		};
	}
}
