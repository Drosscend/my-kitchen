import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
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
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().back();
		}

		session.flash('success', i18n.t('notices.invitation_cancelled'));

		return response.redirect().toRoute('households.show', { household: householdId.toString() });
	}
}
