import { inject } from '@adonisjs/core';
import { householdErrorMessages } from '#app/households/error_messages';
import { FollowHouseholdAlerts } from '#notifications/actions/follow_household_alerts';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class FollowHouseholdAlertsController {
	static readonly validator = FollowHouseholdAlerts.validator;

	constructor(private readonly followHouseholdAlerts: FollowHouseholdAlerts) {}

	async execute({ params, request, response, auth, session }: HttpContext) {
		const result = await this.followHouseholdAlerts.execute(auth.getUserOrFail(), {
			...request.only(['isFollowed']),
			householdId: params.household,
		});

		if (!result.ok) {
			session.flash('error', householdErrorMessages[result.error.type]);

			return response.redirect().back();
		}

		session.flash('success', 'Notifications mises à jour');

		return response.redirect().toRoute('households.show', { household: params.household });
	}
}
