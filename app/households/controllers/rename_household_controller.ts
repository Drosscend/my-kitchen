import { inject } from '@adonisjs/core';
import { householdErrorMessages } from '#app/households/error_messages';
import { RenameHousehold } from '#households/actions/rename_household';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RenameHouseholdController {
	static readonly validator = RenameHousehold.validator;

	constructor(private readonly renameHousehold: RenameHousehold) {}

	async execute({ request, response, auth, householdId, session }: HttpContext) {
		const result = await this.renameHousehold.execute(auth.getUserOrFail(), {
			...request.only(['name']),
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			session.flash('error', householdErrorMessages[result.error.type]);

			return response.redirect().back();
		}

		session.flash('success', 'Nom du foyer enregistré');

		return response.redirect().toRoute('households.show', { household: householdId.toString() });
	}
}
