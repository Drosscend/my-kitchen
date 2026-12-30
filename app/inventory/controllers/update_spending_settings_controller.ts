import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { UpdateSpendingSettings } from '#inventory/actions/update_spending_settings';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateSpendingSettingsController {
	static readonly validator = UpdateSpendingSettings.validator;

	constructor(private readonly updateSpendingSettings: UpdateSpendingSettings) {}

	async execute({ request, response, auth, householdId, session, i18n }: HttpContext) {
		const { isTracked, currency } = request.only(['isTracked', 'currency']);

		const result = await this.updateSpendingSettings.execute(auth.getUserOrFail(), {
			isTracked,
			currency,
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		if (isTracked === false) {
			session.flash('success', i18n.t('notices.spending_off'));
			session.flash('event', { name: 'spending-off' });
		}

		return response.redirect().back();
	}
}
