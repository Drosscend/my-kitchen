import { BaseTransformer } from '@adonisjs/core/transformers';
import type { PurchasedProductView } from '#inventory/queries/purchase_search_query';

export default class PurchasedProductTransformer extends BaseTransformer<PurchasedProductView> {
	toObject() {
		return this.pick(this.resource, ['name', 'category', 'purchases']);
	}
}
