import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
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
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().back();
		}

		session.flash('success', i18n.t('notices.member_removed'));

		return response.redirect().toRoute('households.show', { household: householdId.toString() });
	}
}
