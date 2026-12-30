import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import MonthSpendingTransformer from '#app/inventory/transformers/month_spending_transformer';
import ReceiptToCheckTransformer from '#app/inventory/transformers/receipt_to_check_transformer';
import { MonthSpendingQuery } from '#inventory/queries/month_spending_query';
import { ReceiptsToCheckQuery } from '#inventory/queries/receipts_to_check_query';

@inject()
export default class MonthSpendingController {
	constructor(
		private readonly monthSpending: MonthSpendingQuery,
		private readonly receiptsToCheck: ReceiptsToCheckQuery,
	) {}

	async render({ auth, householdId, inertia, request }: HttpContext) {
		const user = auth.getUserOrFail();
		const month = await this.monthSpending.execute(user, householdId, request.only(['month']));
		const receipts = await this.receiptsToCheck.execute(user, householdId);

		if (!month || !receipts) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('purchases/month', {
			spending: MonthSpendingTransformer.transform(month),
			receipts: ReceiptToCheckTransformer.transform(receipts),
		});
	}
}
