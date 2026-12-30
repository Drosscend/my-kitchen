import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { DeclineInvitation } from '#households/actions/decline_invitation';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class DeclineInvitationController {
	constructor(private readonly declineInvitation: DeclineInvitation) {}

	async execute({ params, response, auth, session, i18n }: HttpContext) {
		const result = await this.declineInvitation.execute(auth.getUserOrFail(), { invitationId: params.id });

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		session.flash('success', i18n.t('notices.invitation_declined'));

		return response.redirect().toRoute('account.show');
	}
}
