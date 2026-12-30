import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import ReceiptToCheckTransformer from '#app/inventory/transformers/receipt_to_check_transformer';
import YearSpendingTransformer from '#app/inventory/transformers/year_spending_transformer';
import { ReceiptsToCheckQuery } from '#inventory/queries/receipts_to_check_query';
import { YearSpendingQuery } from '#inventory/queries/year_spending_query';

@inject()
export default class YearSpendingController {
	constructor(
		private readonly yearSpending: YearSpendingQuery,
		private readonly receiptsToCheck: ReceiptsToCheckQuery,
	) {}

	async render({ auth, householdId, inertia, request }: HttpContext) {
		const user = auth.getUserOrFail();
		const spending = await this.yearSpending.execute(user, householdId, request.only(['year']));
		const receipts = await this.receiptsToCheck.execute(user, householdId);

		if (!spending || !receipts) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('purchases/year', {
			spending: YearSpendingTransformer.transform(spending),
			receipts: ReceiptToCheckTransformer.transform(receipts),
		});
	}
}
