import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { UpdateExpiryWarnings } from '#inventory/actions/update_expiry_warnings';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateExpiryWarningsController {
	static readonly validator = UpdateExpiryWarnings.validator;

	constructor(private readonly updateExpiryWarnings: UpdateExpiryWarnings) {}

	async execute({ request, response, auth, householdId, session, i18n }: HttpContext) {
		const result = await this.updateExpiryWarnings.execute(auth.getUserOrFail(), {
			...request.only(['warnings']),
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().back();
		}

		session.flash('success', i18n.t('notices.warnings_saved'));

		return response.redirect().toRoute('households.show', { household: householdId.toString() });
	}
}
