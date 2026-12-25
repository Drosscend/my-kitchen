import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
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
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().back();
		}

		session.flash('success', i18n.t('notices.household_renamed'));

		return response.redirect().toRoute('households.show', { household: householdId.toString() });
	}
}
