import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { StoreTripItem } from '#inventory/actions/store_trip_item';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class StoreTripItemController {
	static readonly validator = StoreTripItem.validator;

	constructor(private readonly storeTripItem: StoreTripItem) {}

	async execute({ request, response, auth, householdId, session, params, i18n }: HttpContext) {
		const result = await this.storeTripItem.execute(auth.getUserOrFail(), {
			...request.only(['name', 'amount']),
			tripId: params.id,
			itemId: params.itemId,
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		session.flash('success', i18n.t('notices.receipt_stored', { count: 1 }));
		session.flash('event', { name: 'trip-item-store' });

		return response.redirect().back();
	}
}
