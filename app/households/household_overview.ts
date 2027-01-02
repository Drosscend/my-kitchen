import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import HouseholdOverviewTransformer from '#app/households/transformers/household_overview_transformer';
import { HouseholdDetailsQuery } from '#households/queries/household_details_query';
import { HouseholdAlertsQuery } from '#notifications/queries/household_alerts_query';

/**
 * What the menu of a household shows beside each of its sections.
 */
@inject()
export class HouseholdOverview {
	constructor(
		private readonly householdDetails: HouseholdDetailsQuery,
		private readonly householdAlerts: HouseholdAlertsQuery,
	) {}

	async execute({ auth, householdId }: Pick<HttpContext, 'auth' | 'householdId'>) {
		const user = auth.getUserOrFail();

		const [household, alerts] = await Promise.all([
			this.householdDetails.execute(user, householdId),
			this.householdAlerts.execute(user),
		]);

		if (!household) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return HouseholdOverviewTransformer.transform({
			household,
			isFollowed: alerts.some(({ id, isFollowed }) => id.equals(householdId) && isFollowed),
		});
	}
}
