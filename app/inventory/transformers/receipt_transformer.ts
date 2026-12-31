import { BaseTransformer } from '@adonisjs/core/transformers';
import type { ReceiptView } from '#inventory/queries/receipt_query';

export default class ReceiptTransformer extends BaseTransformer<ReceiptView> {
	toObject() {
		return this.pick(this.resource, ['id', 'shop', 'boughtOn', 'total', 'lines', 'basket']);
	}
}
