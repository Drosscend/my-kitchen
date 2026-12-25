import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { DeclineInvitation } from '#households/actions/decline_invitation';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class DeclineInvitationController {
	constructor(private readonly declineInvitation: DeclineInvitation) {}

	async execute({ params, response, auth, session, i18n }: HttpContext) {
		const result = await this.declineInvitation.execute(auth.getUserOrFail(), { invitationId: params.id });

		if (!result.ok) {
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().back();
		}

		session.flash('success', i18n.t('notices.invitation_declined'));

		return response.redirect().toRoute('account.show');
	}
}
