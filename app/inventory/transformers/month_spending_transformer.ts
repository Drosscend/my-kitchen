import { BaseTransformer } from '@adonisjs/core/transformers';
import ShoppingTripSummaryTransformer from '#app/inventory/transformers/shopping_trip_summary_transformer';
import type { MonthSpendingView } from '#inventory/queries/month_spending_query';

export default class MonthSpendingTransformer extends BaseTransformer<MonthSpendingView> {
	toObject() {
		return {
			...this.pick(this.resource, [
				'month',
				'previousMonth',
				'nextMonth',
				'spending',
				'change',
				'months',
				'categories',
			]),
			trips: ShoppingTripSummaryTransformer.transform(this.resource.trips),
		};
	}
}
