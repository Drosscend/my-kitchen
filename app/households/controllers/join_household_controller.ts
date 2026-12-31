import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { JoinHousehold } from '#households/actions/join_household';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class JoinHouseholdController {
	constructor(private readonly joinHousehold: JoinHousehold) {}

	async execute({ params, response, auth, session, i18n }: HttpContext) {
		const result = await this.joinHousehold.execute(auth.getUserOrFail(), {
			token: params.token,
			invitationId: params.id,
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		session.flash('success', i18n.t('notices.household_joined'));
		session.flash('event', { name: 'household-join' });

		return response.redirect().toRoute('inventory.index', { household: result.value.toString() });
	}
}
