import { BaseTransformer } from '@adonisjs/core/transformers';
import type { ReceiptToCheck } from '#inventory/queries/receipts_to_check_query';

export default class ReceiptTransformer extends BaseTransformer<ReceiptToCheck> {
	toObject() {
		return this.pick(this.resource, ['id', 'shop', 'boughtOn', 'total', 'lines']);
	}
}
