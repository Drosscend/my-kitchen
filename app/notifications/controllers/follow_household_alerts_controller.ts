import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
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
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().back();
		}

		session.flash('success', i18n.t('notices.notifications_saved'));

		return response.redirect().toRoute('households.show', { household: params.household });
	}
}
