import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { CreateInvitationLink } from '#households/actions/create_invitation_link';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class CreateInvitationLinkController {
	constructor(private readonly createInvitationLink: CreateInvitationLink) {}

	async execute({ response, auth, householdId, session, i18n }: HttpContext) {
		const result = await this.createInvitationLink.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().back();
		}

		// The page shows the link once: only its hash is kept.
		session.flash('invitationLink', result.value);

		return response.redirect().toRoute('households.show', { household: householdId.toString() });
	}
}
