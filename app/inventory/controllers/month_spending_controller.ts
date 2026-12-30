import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import MonthSpendingTransformer from '#app/inventory/transformers/month_spending_transformer';
import SpendingSettingsTransformer from '#app/inventory/transformers/spending_settings_transformer';
import { MonthSpendingQuery } from '#inventory/queries/month_spending_query';
import { SpendingSettingsQuery } from '#inventory/queries/spending_settings_query';

@inject()
export default class MonthSpendingController {
	constructor(
		private readonly monthSpending: MonthSpendingQuery,
		private readonly spendingSettings: SpendingSettingsQuery,
	) {}

	async render({ auth, householdId, inertia, request }: HttpContext) {
		const user = auth.getUserOrFail();
		const month = await this.monthSpending.execute(user, householdId, request.only(['month']));
		const settings = await this.spendingSettings.execute(user, householdId);

		if (!month || !settings) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('purchases/month', {
			spending: MonthSpendingTransformer.transform(month),
			settings: SpendingSettingsTransformer.transform(settings),
		});
	}
}
