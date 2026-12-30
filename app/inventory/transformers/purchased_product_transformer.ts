import { BaseTransformer } from '@adonisjs/core/transformers';
import type { PurchasedProductView } from '#inventory/queries/purchased_products_query';

export default class PurchasedProductTransformer extends BaseTransformer<PurchasedProductView> {
	toObject() {
		return this.pick(this.resource, ['ingredientId', 'name', 'category', 'lastPurchase', 'price']);
	}
}
