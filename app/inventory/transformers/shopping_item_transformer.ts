import { BaseTransformer } from '@adonisjs/core/transformers';
import type { ShoppingItemView } from '#inventory/queries/shopping_list_query';

export default class ShoppingItemTransformer extends BaseTransformer<ShoppingItemView> {
	toObject() {
		return this.pick(this.resource, [
			'id',
			'ingredientId',
			'name',
			'quantity',
			'unit',
			'container',
			'size',
			'category',
			'state',
			'aisle',
			'isInBasket',
			'isHousehold',
			'stock',
		]);
	}
}
