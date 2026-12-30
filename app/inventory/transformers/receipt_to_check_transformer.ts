import { BaseTransformer } from '@adonisjs/core/transformers';
import type { ReceiptToCheck } from '#inventory/queries/receipts_to_check_query';

export default class ReceiptToCheckTransformer extends BaseTransformer<ReceiptToCheck> {
	toObject() {
		return {
			...this.pick(this.resource, ['id', 'shop', 'boughtOn', 'total']),
			lineCount: this.resource.lines.length,
		};
	}
}
