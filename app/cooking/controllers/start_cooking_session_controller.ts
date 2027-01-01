import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { currentSessionId } from '#app/identity/current_session';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { StartCookingSession } from '#cooking/actions/start_cooking_session';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class StartCookingSessionController {
	static readonly validator = StartCookingSession.validator;

	constructor(private readonly startCookingSession: StartCookingSession) {}

	async execute(ctx: HttpContext) {
		const { response, auth, session, params, householdId } = ctx;

		const result = await this.startCookingSession.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
			recipeId: params.id,
			deviceId: currentSessionId(ctx),
		});

		if (!result.ok) {
			throw new OperationRefused(result.error, urlFor('recipes.index', { household: params.household }));
		}

		session.flash('event', { name: 'cooking-start' });

		return response.redirect().toRoute('cooking.show', { code: result.value });
	}
}
