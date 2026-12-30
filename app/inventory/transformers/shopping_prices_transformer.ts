import { BaseTransformer } from '@adonisjs/core/transformers';
import type { ShoppingPricesView } from '#inventory/queries/shopping_prices_query';

export default class ShoppingPricesTransformer extends BaseTransformer<ShoppingPricesView> {
	toObject() {
		return this.pick(this.resource, ['estimate', 'items', 'shops']);
	}
}
