import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { UpdateInventorySettings } from '#inventory/actions/update_inventory_settings';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateInventorySettingsController {
	static readonly validator = UpdateInventorySettings.validator;

	constructor(private readonly updateInventorySettings: UpdateInventorySettings) {}

	async execute({ request, response, auth, householdId, session, i18n }: HttpContext) {
		const { tracksExpiry, tracksPrices, currency } = request.only(['tracksExpiry', 'tracksPrices', 'currency']);

		const result = await this.updateInventorySettings.execute(auth.getUserOrFail(), {
			tracksExpiry,
			tracksPrices,
			currency,
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		if (tracksExpiry === false) {
			session.flash('success', i18n.t('notices.expiry_off'));
			session.flash('event', { name: 'expiry-off' });
		}

		if (tracksPrices === false) {
			session.flash('success', i18n.t('notices.spending_off'));
			session.flash('event', { name: 'spending-off' });
		}

		return response.redirect().back();
	}
}
