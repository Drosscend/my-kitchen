import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import CookingSessionTransformer from '#app/cooking/transformers/cooking_session_transformer';
import { CookingSessionQuery } from '#cooking/queries/cooking_session_query';

@inject()
export default class CookingSessionController {
	constructor(private readonly cookingSessions: CookingSessionQuery) {}

	async render({ inertia, params }: HttpContext) {
		const session = await this.cookingSessions.execute({ code: params.code });

		if (!session) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('cook/show', {
			session: CookingSessionTransformer.transform(session),
		});
	}
}
