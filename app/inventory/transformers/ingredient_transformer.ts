import { BaseTransformer } from '@adonisjs/core/transformers';
import type { UnitPrice } from '#inventory/domain/price';
import type { IngredientView } from '#inventory/queries/inventory_query';

export default class IngredientTransformer extends BaseTransformer<IngredientView & { price: UnitPrice | null }> {
	toObject() {
		return {
			...this.pick(this.resource, [
				'id',
				'name',
				'quantity',
				'unit',
				'container',
				'category',
				'state',
				'lowStockThreshold',
				'isLowStock',
				'usualAmount',
				'isPerishable',
				'expiryStatus',
				'isUrgent',
				'urgency',
				'expiresOn',
				'daysLeft',
				'defaultExpiryKind',
				'updatedAt',
				'price',
			]),
			batches: this.resource.batches.map((batch) =>
				this.pick(batch, [
					'id',
					'quantity',
					'unit',
					'container',
					'size',
					'expiresOn',
					'expiryKind',
					'expiryStatus',
					'isUrgent',
					'daysLeft',
				]),
			),
		};
	}
}
