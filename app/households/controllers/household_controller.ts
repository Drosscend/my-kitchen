import { inject } from '@adonisjs/core';
import HouseholdDetailsTransformer from '#app/households/transformers/household_details_transformer';
import ExpiryWarningTransformer from '#app/inventory/transformers/expiry_warning_transformer';
import { HouseholdDetailsQuery } from '#households/queries/household_details_query';
import { ExpiryWarningsQuery } from '#inventory/queries/expiry_warnings_query';
import { HouseholdAlertsQuery } from '#notifications/queries/household_alerts_query';
import type { HttpContext } from '@adonisjs/core/http';

/**
 * The page of a household: its name, its members, its invitations and
 * its expiry warnings, which only its creator changes, and whether its
 * alerts reach the user.
 */
@inject()
export default class HouseholdController {
	constructor(
		private readonly householdDetails: HouseholdDetailsQuery,
		private readonly expiryWarnings: ExpiryWarningsQuery,
		private readonly householdAlerts: HouseholdAlertsQuery,
	) {}

	async render({ auth, inertia, response, householdId, session }: HttpContext) {
		const user = auth.getUserOrFail();

		const [household, warnings, alerts] = await Promise.all([
			this.householdDetails.execute(user, householdId),
			this.expiryWarnings.execute(user, householdId),
			this.householdAlerts.execute(user.getIdentifier()),
		]);

		if (!household || !warnings) {
			response.status(404);

			return inertia.render('errors/not_found', {});
		}

		return inertia.render('households/show', {
			details: HouseholdDetailsTransformer.transform(household),
			canManage: household.canManage,
			expiryWarnings: ExpiryWarningTransformer.transform(warnings),
			isFollowed: alerts.some(({ id, isFollowed }) => id.equals(householdId) && isFollowed),
			// SAFETY: only CreateInvitationLinkController flashes this key, with the address it made.
			invitationLink: session.flashMessages.get('invitationLink') as string | undefined,
		});
	}
}
