import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { DiscardReceipt } from '#inventory/actions/discard_receipt';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class DiscardReceiptController {
	constructor(private readonly discardReceipt: DiscardReceipt) {}

	async execute({ response, auth, householdId, params }: HttpContext) {
		const result = await this.discardReceipt.execute(auth.getUserOrFail(), {
			id: params.id,
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			throw new OperationRefused(result.error, urlFor('purchases.index', { household: params.household }));
		}

		return response.redirect().toRoute('purchases.index', { household: params.household });
	}
}
