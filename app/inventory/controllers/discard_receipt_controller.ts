import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { DiscardReceipt } from '#inventory/actions/discard_receipt';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class DiscardReceiptController {
	constructor(private readonly discardReceipt: DiscardReceipt) {}

	async execute({ response, auth, householdId, session, params, i18n }: HttpContext) {
		const result = await this.discardReceipt.execute(auth.getUserOrFail(), {
			id: params.id,
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			session.flash('error', refusalText(i18n, result.error));
		}

		return response.redirect().toRoute('purchases.index', { household: params.household });
	}
}
