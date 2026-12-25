import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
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
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().back();
		}

		session.flash('success', i18n.t('notices.household_joined'));

		return response.redirect().toRoute('inventory.index', { household: result.value.toString() });
	}
}
