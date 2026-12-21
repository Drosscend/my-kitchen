import { inject } from '@adonisjs/core';
import { cookingErrorMessages } from '#app/cooking/error_messages';
import { CookingSessionQuery } from '#cooking/queries/cooking_session_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class JoinCookingSessionController {
	static readonly validator = CookingSessionQuery.validator;

	constructor(private readonly cookingSessions: CookingSessionQuery) {}

	render({ inertia }: HttpContext) {
		return inertia.render('cook/join', {});
	}

	async execute({ request, response, session }: HttpContext) {
		const cookingSession = await this.cookingSessions.execute(request.only(['code']));

		if (!cookingSession) {
			session.flashInputErrors({ code: cookingErrorMessages.session_not_found });

			return response.redirect().toRoute('cooking.join');
		}

		session.flash('event', { name: 'cooking-join' });

		return response.redirect().toRoute('cooking.show', { code: cookingSession.code });
	}
}
