import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { LeaveHousehold } from '#households/actions/leave_household';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class LeaveHouseholdController {
	constructor(private readonly leaveHousehold: LeaveHousehold) {}

	async execute({ response, auth, householdId, session, i18n }: HttpContext) {
		const result = await this.leaveHousehold.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		session.flash('success', i18n.t('notices.household_left'));

		return response.redirect().toRoute('account.show');
	}
}
