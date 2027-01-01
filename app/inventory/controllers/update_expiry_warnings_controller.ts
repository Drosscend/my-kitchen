import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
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
			throw new OperationRefused(result.error);
		}

		session.flash('success', i18n.t('notices.warnings_saved'));

		return response.redirect().toRoute('households.dates.show', { household: householdId.toString() });
	}
}
