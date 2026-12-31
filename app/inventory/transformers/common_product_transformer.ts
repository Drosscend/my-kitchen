import { BaseTransformer } from '@adonisjs/core/transformers';
import type { CommonProduct } from '#inventory/domain/product_dictionary';

export default class CommonProductTransformer extends BaseTransformer<CommonProduct> {
	toObject() {
		return this.pick(this.resource, ['name', 'aliases', 'category', 'state', 'quantity', 'unit', 'container', 'size']);
	}
}
