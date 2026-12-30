import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { StoreReceipt } from '#inventory/actions/store_receipt';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class StoreReceiptController {
	static readonly validator = StoreReceipt.validator;

	constructor(private readonly storeReceipt: StoreReceipt) {}

	async execute({ request, response, auth, householdId, session, params, i18n }: HttpContext) {
		const result = await this.storeReceipt.execute(auth.getUserOrFail(), {
			...request.only(['shop', 'boughtOn', 'total', 'isStocked', 'lines']),
			readingId: params.id,
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			const isGone = ['receipt_not_found', 'receipt_already_stored'].includes(result.error.type);

			throw new OperationRefused(
				result.error,
				isGone ? urlFor('purchases.index', { household: params.household }) : undefined,
			);
		}

		const { tripId, storedCount } = result.value;
		session.flash('success', i18n.t('notices.receipt_stored', { count: storedCount }));
		session.flash('event', { name: 'receipt-store', data: { count: storedCount } });

		return response.redirect().toRoute('purchases.show', { household: params.household, id: tripId });
	}
}
