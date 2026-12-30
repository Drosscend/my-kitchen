import { BaseTransformer } from '@adonisjs/core/transformers';
import type { YearSpendingView } from '#inventory/queries/year_spending_query';

export default class YearSpendingTransformer extends BaseTransformer<YearSpendingView> {
	toObject() {
		return this.pick(this.resource, [
			'year',
			'isOngoing',
			'previousYear',
			'nextYear',
			'total',
			'change',
			'tripCount',
			'previousTripCount',
			'months',
			'causes',
			'rises',
			'falls',
			'dearest',
		]);
	}
}
