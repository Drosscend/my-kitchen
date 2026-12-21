import { inject } from '@adonisjs/core';
import { householdErrorMessages } from '#app/households/error_messages';
import { UpdateExpiryWarnings } from '#inventory/actions/update_expiry_warnings';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateExpiryWarningsController {
	static readonly validator = UpdateExpiryWarnings.validator;

	constructor(private readonly updateExpiryWarnings: UpdateExpiryWarnings) {}

	async execute({ request, response, auth, householdId, session }: HttpContext) {
		const result = await this.updateExpiryWarnings.execute(auth.getUserOrFail(), {
			...request.only(['warnings']),
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			session.flash('error', householdErrorMessages[result.error.type]);

			return response.redirect().back();
		}

		session.flash('success', "Délais d'alerte enregistrés");

		return response.redirect().toRoute('households.show', { household: householdId.toString() });
	}
}
