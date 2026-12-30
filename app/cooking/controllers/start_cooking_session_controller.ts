import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { StartCookingSession } from '#cooking/actions/start_cooking_session';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class StartCookingSessionController {
	static readonly validator = StartCookingSession.validator;

	constructor(private readonly startCookingSession: StartCookingSession) {}

	async execute({ request, response, auth, session, params, householdId }: HttpContext) {
		const result = await this.startCookingSession.execute(auth.getUserOrFail(), {
			...request.only(['device']),
			householdId: householdId.toString(),
			recipeId: params.id,
		});

		if (!result.ok) {
			throw new OperationRefused(result.error, urlFor('recipes.index', { household: params.household }));
		}

		session.flash('event', { name: 'cooking-start' });

		return response.redirect().toRoute('cooking.show', { code: result.value });
	}
}
