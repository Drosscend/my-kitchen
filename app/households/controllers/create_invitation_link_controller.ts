import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { CreateInvitationLink } from '#households/actions/create_invitation_link';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class CreateInvitationLinkController {
	constructor(private readonly createInvitationLink: CreateInvitationLink) {}

	async execute({ response, auth, householdId, session }: HttpContext) {
		const result = await this.createInvitationLink.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		// The page shows the link once: only its hash is kept.
		session.flash('invitationLink', result.value);
		session.flash('event', { name: 'household-invite', data: { method: 'link' } });

		return response.redirect().back(urlFor('households.members.show', { household: householdId.toString() }));
	}
}
