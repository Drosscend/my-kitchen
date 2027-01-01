import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { FollowHouseholdAlerts } from '#notifications/actions/follow_household_alerts';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class FollowHouseholdAlertsController {
	static readonly validator = FollowHouseholdAlerts.validator;

	constructor(private readonly followHouseholdAlerts: FollowHouseholdAlerts) {}

	async execute({ params, request, response, auth, session, i18n }: HttpContext) {
		const result = await this.followHouseholdAlerts.execute(auth.getUserOrFail(), {
			...request.only(['isFollowed']),
			householdId: params.household,
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		session.flash('success', i18n.t('notices.notifications_saved'));

		return response.redirect().toRoute('households.notifications.show', { household: params.household });
	}
}
