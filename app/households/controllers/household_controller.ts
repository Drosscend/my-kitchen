import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import HouseholdDetailsTransformer from '#app/households/transformers/household_details_transformer';
import ExpiryWarningTransformer from '#app/inventory/transformers/expiry_warning_transformer';
import InventorySettingsTransformer from '#app/inventory/transformers/inventory_settings_transformer';
import { HouseholdDetailsQuery } from '#households/queries/household_details_query';
import { CURRENCY_VALUES } from '#inventory/domain/spending';
import { ExpiryWarningsQuery } from '#inventory/queries/expiry_warnings_query';
import { InventorySettingsQuery } from '#inventory/queries/inventory_settings_query';
import { HouseholdAlertsQuery } from '#notifications/queries/household_alerts_query';

@inject()
export default class HouseholdController {
	constructor(
		private readonly householdDetails: HouseholdDetailsQuery,
		private readonly expiryWarnings: ExpiryWarningsQuery,
		private readonly householdAlerts: HouseholdAlertsQuery,
		private readonly inventorySettings: InventorySettingsQuery,
	) {}

	async render({ auth, inertia, householdId, session }: HttpContext) {
		const user = auth.getUserOrFail();

		const [household, warnings, alerts, settings] = await Promise.all([
			this.householdDetails.execute(user, householdId),
			this.expiryWarnings.execute(user, householdId),
			this.householdAlerts.execute(user),
			this.inventorySettings.execute(user, householdId),
		]);

		if (!household || !warnings || !settings) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('households/show', {
			details: HouseholdDetailsTransformer.transform(household),
			canManage: household.canManage,
			expiryWarnings: ExpiryWarningTransformer.transform(warnings),
			settings: InventorySettingsTransformer.transform(settings),
			currencies: [...CURRENCY_VALUES],
			isFollowed: alerts.some(({ id, isFollowed }) => id.equals(householdId) && isFollowed),
			// SAFETY: only CreateInvitationLinkController flashes this key, with the address it made.
			invitationLink: session.flashMessages.get('invitationLink') as string | undefined,
		});
	}
}
