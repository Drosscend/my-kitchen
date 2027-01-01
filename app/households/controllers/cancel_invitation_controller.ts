import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { CancelInvitation } from '#households/actions/cancel_invitation';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class CancelInvitationController {
	constructor(private readonly cancelInvitation: CancelInvitation) {}

	async execute({ params, response, auth, householdId, session, i18n }: HttpContext) {
		const result = await this.cancelInvitation.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
			invitationId: params.id,
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		session.flash('success', i18n.t('notices.invitation_cancelled'));

		return response.redirect().back(urlFor('households.members.show', { household: householdId.toString() }));
	}
}
