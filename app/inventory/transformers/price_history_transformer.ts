import { BaseTransformer } from '@adonisjs/core/transformers';
import type { PriceHistory } from '#inventory/domain/price';

export default class PriceHistoryTransformer extends BaseTransformer<PriceHistory> {
	toObject() {
		return this.pick(this.resource, [
			'cents',
			'currency',
			'unit',
			'container',
			'usualCents',
			'isLow',
			'extremes',
			'curve',
			'season',
			'change',
			'shops',
			'purchases',
		]);
	}
}
