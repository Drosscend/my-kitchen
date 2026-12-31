import { inject } from '@adonisjs/core';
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
			if (result.error.type === 'invalid_email_address') {
				session.flashInputErrors({ email: refusalText(i18n, result.error) });
			} else {
				throw new OperationRefused(result.error);
			}

			return response.redirect().back();
		}

		session.flash('success', i18n.t('notices.invitation_sent'));
		session.flash('event', { name: 'household-invite', data: { method: 'email' } });

		return response.redirect().toRoute('households.show', { household: householdId.toString() });
	}
}
