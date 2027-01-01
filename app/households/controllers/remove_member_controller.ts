import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { RemoveMember } from '#households/actions/remove_member';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RemoveMemberController {
	constructor(private readonly removeMember: RemoveMember) {}

	async execute({ params, response, auth, householdId, session, i18n }: HttpContext) {
		const result = await this.removeMember.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
			memberId: params.id,
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		session.flash('success', i18n.t('notices.member_removed'));

		return response.redirect().back(urlFor('households.members.show', { household: householdId.toString() }));
	}
}
