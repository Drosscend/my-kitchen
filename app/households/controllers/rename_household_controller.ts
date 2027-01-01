import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { RenameHousehold } from '#households/actions/rename_household';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RenameHouseholdController {
	static readonly validator = RenameHousehold.validator;

	constructor(private readonly renameHousehold: RenameHousehold) {}

	async execute({ request, response, auth, householdId, session, i18n }: HttpContext) {
		const result = await this.renameHousehold.execute(auth.getUserOrFail(), {
			...request.only(['name']),
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		session.flash('success', i18n.t('notices.household_renamed'));

		return response.redirect().back(urlFor('households.show', { household: householdId.toString() }));
	}
}
