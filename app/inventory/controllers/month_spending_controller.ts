import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import InventorySettingsTransformer from '#app/inventory/transformers/inventory_settings_transformer';
import MonthSpendingTransformer from '#app/inventory/transformers/month_spending_transformer';
import { InventorySettingsQuery } from '#inventory/queries/inventory_settings_query';
import { MonthSpendingQuery } from '#inventory/queries/month_spending_query';

@inject()
export default class MonthSpendingController {
	constructor(
		private readonly monthSpending: MonthSpendingQuery,
		private readonly inventorySettings: InventorySettingsQuery,
	) {}

	async render({ auth, householdId, inertia, request }: HttpContext) {
		const user = auth.getUserOrFail();
		const month = await this.monthSpending.execute(user, householdId, request.only(['month']));
		const settings = await this.inventorySettings.execute(user, householdId);

		if (!month || !settings) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('purchases/month', {
			spending: MonthSpendingTransformer.transform(month),
			settings: InventorySettingsTransformer.transform(settings),
		});
	}
}
