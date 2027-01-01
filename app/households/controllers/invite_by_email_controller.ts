import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { refusalText } from '#app/shared/refusals';
import { InviteByEmail } from '#households/actions/invite_by_email';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class InviteByEmailController {
	static readonly validator = InviteByEmail.validator;

	constructor(private readonly inviteByEmail: InviteByEmail) {}

	async execute({ request, response, auth, householdId, session, i18n }: HttpContext) {
		const result = await this.inviteByEmail.execute(auth.getUserOrFail(), {
			...request.only(['email']),
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			if (result.error.type === 'not_creator') {
				throw new OperationRefused(result.error);
			}

			session.flashInputErrors({ email: refusalText(i18n, result.error) });

			return response.redirect().back();
		}

		session.flash('success', i18n.t('notices.invitation_sent'));
		session.flash('event', { name: 'household-invite', data: { method: 'email' } });

		return response.redirect().back(urlFor('households.members.show', { household: householdId.toString() }));
	}
}
