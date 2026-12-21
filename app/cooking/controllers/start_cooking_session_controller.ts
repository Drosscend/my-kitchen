import { inject } from '@adonisjs/core';
import { cookingErrorMessages } from '#app/cooking/error_messages';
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
			session.flash('error', cookingErrorMessages[result.error.type]);

			return response.redirect().toRoute('recipes.index', { household: params.household });
		}

		session.flash('event', { name: 'cooking-start' });

		return response.redirect().toRoute('cooking.show', { code: result.value });
	}
}
