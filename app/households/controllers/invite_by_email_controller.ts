import { inject } from '@adonisjs/core';
import { householdErrorMessages } from '#app/households/error_messages';
import { InviteByEmail } from '#households/actions/invite_by_email';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class InviteByEmailController {
	static readonly validator = InviteByEmail.validator;

	constructor(private readonly inviteByEmail: InviteByEmail) {}

	async execute({ request, response, auth, householdId, session }: HttpContext) {
		const result = await this.inviteByEmail.execute(auth.getUserOrFail(), {
			...request.only(['email']),
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			if (result.error.type === 'invalid_email_address') {
				session.flashInputErrors({ email: householdErrorMessages[result.error.type] });
			} else {
				session.flash('error', householdErrorMessages[result.error.type]);
			}

			return response.redirect().back();
		}

		session.flash('success', 'Invitation envoyée');

		return response.redirect().toRoute('households.show', { household: householdId.toString() });
	}
}
